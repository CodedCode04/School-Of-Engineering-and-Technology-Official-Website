import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { allowedOrigins } from './config/cors.js';

let io;

const getCookieValue = (cookieHeader, name) => {
    const cookie = cookieHeader
        ?.split(';')
        .map(part => part.trim())
        .find(part => part.startsWith(`${name}=`));
    return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
};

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

    io.use((socket, next) => {
        const token = socket.handshake.auth.token ||
            getCookieValue(socket.handshake.headers.cookie, 'accessToken');
        if (!token) {
            return next(new Error('Authentication error'));
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = decoded;
            next();
        } catch (err) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`Socket connected: ${socket.id} (User: ${socket.user.id}, Role: ${socket.user.role})`);
        
        // Join personal room
        socket.join(socket.user.id);
        
        // Join role room
        socket.join(`role:${socket.user.role}`);
        
        // Join branch room if exists
        if (socket.user.branch) {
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
                const User = (await import('./models/User.js')).default;

                const dbUser = await User.findById(socket.user.id);
                const room = await ChatRoom.findById(roomId);
                
                if (room && dbUser && dbUser.status !== 'blocked' && await canAccessRoom(dbUser, room)) {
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
                const { roomId, text, attachment } = data || {};
                const trimmedText = typeof text === 'string' ? text.trim() : '';

                if (!roomId || (!trimmedText && !attachment)) {
                    return ack({ ok: false, error: 'Message content is required' });
                }
                
                const User = (await import('./models/User.js')).default;
                const dbUser = await User.findById(socket.user.id);
                if (!dbUser || dbUser.status === 'blocked') {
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

                const { canAccessRoom } = await import('./controllers/chat.controller.js');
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
                    text: trimmedText,
                    attachment
                });

                const populatedMessage = await message.populate('sender', 'name role');
                io.to(roomId).emit('new_message', populatedMessage);
                ack({ ok: true, message: populatedMessage });
            } catch (err) {
                console.error(err);
                ack({ ok: false, error: 'Failed to send message' });
            }
        });

        socket.on('typing', ({ roomId, isTyping }) => {
            socket.to(roomId).emit('user_typing', { user: socket.user.id, name: socket.user.name, isTyping });
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized');
    }
    return io;
};
