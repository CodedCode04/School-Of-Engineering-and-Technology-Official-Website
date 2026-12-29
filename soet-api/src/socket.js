import { Server } from 'socket.io';
import { allowedOrigins } from './config/cors.js';
import { resolveSession } from './utils/session.js';
import { parseChatContent } from './utils/chat-content.js';
import User from './models/User.js';

let io;

const getCookieValue = (cookieHeader, name) => {
    const cookie = cookieHeader
        ?.split(';')
        .map(part => part.trim())
        .find(part => part.startsWith(`${name}=`));
    return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
};

// Accounts waiting for approval never join role, branch or chat rooms.
export const APPROVED_ROOM = 'approved';
const isApproved = (user) => user.role === 'admin' || user.status === 'approved';

export const initSocket = (server) => {
    const developmentOrigins = process.env.NODE_ENV === 'production'
        ? []
        : ['http://localhost:5173', 'http://127.0.0.1:5173'];
    const origins = [...new Set([...allowedOrigins, ...developmentOrigins])];

    io = new Server(server, {
        cors: {
            origin: origins,
            methods: ['GET', 'POST', 'PUT', 'DELETE'],
            credentials: true
        }
    });

    io.use(async (socket, next) => {
        const token = socket.handshake.auth.token ||
            getCookieValue(socket.handshake.headers.cookie, 'accessToken');
        if (!token) {
            return next(new Error('Authentication error'));
        }
        try {
            const { user } = await resolveSession(token);
            if (user.status === 'blocked' || user.mustChangePassword) {
                return next(new Error('Authentication error'));
            }
            socket.user = {
                id: user._id.toString(),
                name: user.name,
                role: user.role,
                branch: user.branch?.toString(),
                approved: isApproved(user)
            };
            next();
        } catch (err) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`Socket connected: ${socket.id} (User: ${socket.user.id}, Role: ${socket.user.role})`);
        
        // Join personal room
        socket.join(socket.user.id);
        
        if (socket.user.approved) {
            socket.join(APPROVED_ROOM);
            socket.join(`role:${socket.user.role}`);
        }

        if (socket.user.approved && socket.user.branch) {
            socket.join(`branch:${socket.user.branch}`);
        }

        socket.on('disconnect', () => {
            console.log(`Socket disconnected: ${socket.id}`);
        });

        // Chat Events
        socket.on('join_room', async (roomId) => {
            try {
                if (!roomId) return;
                // Dynamically import to avoid circular dependency
                const { canAccessRoom } = await import('./controllers/chat.controller.js');
                const ChatRoom = (await import('./models/ChatRoom.js')).default;

                const dbUser = await User.findById(socket.user.id);
                const room = await ChatRoom.findById(roomId);
                
                if (room && dbUser && isApproved(dbUser) && await canAccessRoom(dbUser, room)) {
                    socket.join(roomId);
                } else {
                    socket.emit('chat_error', { message: 'Access denied' });
                }
            } catch (err) {
                console.error(err);
                socket.emit('chat_error', { message: 'Failed to join chat room' });
            }
        });

        socket.on('leave_room', (roomId) => {
            if (roomId) socket.leave(roomId);
        });

        socket.on('send_message', async (data, callback) => {
            const ack = typeof callback === 'function' ? callback : () => {};
            try {
                const { roomId } = data || {};
                const { text, attachment, error: contentError } = parseChatContent(data || {}, socket.user.id);

                if (!roomId || contentError) {
                    return ack({ ok: false, error: contentError || 'Room is required' });
                }

                const dbUser = await User.findById(socket.user.id);
                if (!dbUser || !isApproved(dbUser)) {
                    socket.emit('chat_error', { message: 'Unauthorized' });
                    return ack({ ok: false, error: 'Unauthorized' });
                }

                if (dbUser.chatBlock?.blocked) {
                    if (!dbUser.chatBlock.until || new Date(dbUser.chatBlock.until) > new Date()) {
                        const errPayload = { message: 'You are blocked from sending messages', reason: dbUser.chatBlock.reason };
                        socket.emit('chat_error', errPayload);
                        return ack({ ok: false, error: errPayload.reason ? `${errPayload.message}: ${errPayload.reason}` : errPayload.message });
                    }
                }

                const { canAccessRoom, toChatMessage } = await import('./controllers/chat.controller.js');
                const ChatRoom = (await import('./models/ChatRoom.js')).default;
                const room = await ChatRoom.findById(roomId);
                
                if (!room || !(await canAccessRoom(dbUser, room))) {
                    socket.emit('chat_error', { message: 'Access denied' });
                    return ack({ ok: false, error: 'Access denied' });
                }

                const Message = (await import('./models/Message.js')).default;
                const message = await Message.create({
                    room: roomId,
                    sender: dbUser._id,
                    text,
                    attachment
                });

                const populatedMessage = await toChatMessage(await message.populate('sender', 'name role'));
                io.to(roomId).emit('new_message', populatedMessage);
                ack({ ok: true, message: populatedMessage });
            } catch (err) {
                console.error(err);
                ack({ ok: false, error: 'Failed to send message' });
            }
        });

        socket.on('typing', (data) => {
            const { roomId, isTyping } = data || {};
            // Only announce typing in a room this user was allowed to join.
            if (typeof roomId !== 'string' || !socket.rooms.has(roomId)) return;
            socket.to(roomId).emit('user_typing', { user: socket.user.id, name: socket.user.name, isTyping: Boolean(isTyping) });
        });
    });

    return io;
};

/** Drop a user's live connections, for example after they are blocked. */
export const disconnectUser = (userId) => {
    io?.in(userId.toString()).disconnectSockets(true);
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized');
    }
    return io;
};
