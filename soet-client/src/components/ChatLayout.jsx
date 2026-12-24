import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

export default function ChatLayout() {
    const { token, api, user } = useAuth();
    const [rooms, setRooms] = useState([]);
    const [activeRoom, setActiveRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [file, setFile] = useState(null);
    const [socket, setSocket] = useState(null);
    const [socketConnected, setSocketConnected] = useState(false);
    const [searchRoom, setSearchRoom] = useState('');
    const [loadingRooms, setLoadingRooms] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [mobileRoomsOpen, setMobileRoomsOpen] = useState(false);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    // Fetch rooms
    const fetchRooms = async () => {
        setLoadingRooms(true);
        try {
            const res = await api.get('/chat/rooms');
            const data = Array.isArray(res.data) ? res.data : [];
            setRooms(data);
            if (data.length > 0) {
                setActiveRoom(prev => (prev && data.some(r => r._id === prev._id)) ? prev : data[0]);
            }
        } catch (err) {
            console.error('Failed to load chat rooms', err);
            toast.error('Could not load chat channels');
        } finally {
            setLoadingRooms(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, [api]);

    const activeRoomRef = useRef(activeRoom);
    useEffect(() => {
        activeRoomRef.current = activeRoom;
    }, [activeRoom]);

    // Setup Socket connection once per token
    useEffect(() => {
        if (!user) return;

        const socketUrl = import.meta.env.VITE_API_BASE_URL ||
                          (window.location.port === '5173' ? 'http://localhost:5000' : window.location.origin);

        const newSocket = io(socketUrl, {
            auth: token ? { token } : {},
            withCredentials: true,
            transports: ['websocket', 'polling']
        });

        newSocket.on('connect', () => {
            setSocketConnected(true);
            if (activeRoomRef.current) {
                newSocket.emit('join_room', activeRoomRef.current._id);
            }
        });

        newSocket.on('disconnect', () => {
            setSocketConnected(false);
        });

        newSocket.on('connect_error', (err) => {
            setSocketConnected(false);
            console.error('Chat socket connection error:', err.message);
        });

        newSocket.on('new_message', (msg) => {
            const current = activeRoomRef.current;
            if (current && msg.room === current._id) {
                setMessages(prev => {
                    if (prev.some(m => m._id === msg._id)) return prev;
                    return [...prev, msg];
                });
                scrollToBottom();
            }
        });

        newSocket.on('message_deleted', ({ messageId }) => {
            setMessages(prev => prev.map(message =>
                message._id === messageId ? { ...message, deleted: true } : message
            ));
        });

        newSocket.on('chat_error', (err) => {
            toast.error(err.message + (err.reason ? `: ${err.reason}` : ''));
        });

        setSocket(newSocket);

        return () => {
            setSocketConnected(false);
            newSocket.disconnect();
        };
    }, [token, user]);

    // Handle joining room and loading messages when activeRoom changes
    useEffect(() => {
        if (!activeRoom) return;

        setLoadingMessages(true);

        if (socket && socket.connected) {
            socket.emit('join_room', activeRoom._id);
        }

        api.get(`/chat/rooms/${activeRoom._id}/messages`)
            .then(res => {
                setMessages(res.data || []);
                scrollToBottom();
            })
            .catch(err => {
                console.error(err);
                toast.error('Failed to load message history');
            })
            .finally(() => {
                setLoadingMessages(false);
            });

        return () => {
            if (socket && socket.connected) {
                socket.emit('leave_room', activeRoom._id);
            }
        };
    }, [activeRoom?._id, socket]);

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const appendUniqueMessage = (newMessage) => {
        if (!newMessage?._id) return;
        setMessages(prev => {
            if (prev.some(m => m._id === newMessage._id)) return prev;
            return [...prev, newMessage];
        });
        scrollToBottom();
    };

    const emitSocketMessage = (payload) => new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('SOCKET_ACK_TIMEOUT')), 6000);
        socket.emit('send_message', payload, (ack) => {
            clearTimeout(timer);
            if (ack?.ok) {
                resolve(ack.message);
            } else {
                reject(new Error(ack?.error || 'Failed to send message'));
            }
        });
    });

    const handleSend = async (e) => {
        e.preventDefault();
        const trimmed = text.trim();
        if (!trimmed && !file) return;
        if (!activeRoom) return;

        setIsSending(true);
        let attachmentUrl = null;

        if (file) {
            const formData = new FormData();
            formData.append('attachment', file);
            try {
                const res = await api.post('/chat/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                attachmentUrl = res.data.url;
            } catch (err) {
                toast.error(err.response?.data?.error || 'Failed to upload attachment');
                setIsSending(false);
                return;
            }
        }

        const payload = {
            roomId: activeRoom._id,
            text: trimmed,
            attachment: attachmentUrl
        };

        try {
            let savedMessage = null;
            if (socket && socket.connected) {
                try {
                    savedMessage = await emitSocketMessage(payload);
                } catch (socketErr) {
                    if (socketErr.message !== 'SOCKET_ACK_TIMEOUT') {
                        throw socketErr;
                    }
                    const res = await api.post(`/chat/rooms/${activeRoom._id}/messages`, {
                        text: trimmed,
                        attachment: attachmentUrl
                    });
                    savedMessage = res.data;
                }
            } else {
                const res = await api.post(`/chat/rooms/${activeRoom._id}/messages`, {
                    text: trimmed,
                    attachment: attachmentUrl
                });
                savedMessage = res.data;
            }

            appendUniqueMessage(savedMessage);
            setText('');
            setFile(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (err) {
            toast.error(err.response?.data?.error || err.message || 'Failed to send message');
        } finally {
            setIsSending(false);
        }
    };

    const handleDelete = async (msgId) => {
        if (!window.confirm('Delete this message?')) return;
        try {
            await api.delete(`/chat/messages/${msgId}`);
            setMessages(prev => prev.map(m => m._id === msgId ? { ...m, deleted: true } : m));
            toast.success('Message deleted');
        } catch (err) {
            toast.error('Failed to delete message');
        }
    };

    const getRoomCategory = (room) => {
        switch (room.type) {
            case 'branch': return 'Department Channel';
            case 'teachers': return 'Faculty Lounge';
            case 'hod': return 'HOD Council';
            case 'admin': return 'Administration';
            case 'alumni': return 'Alumni Network';
            default: return 'General Campus';
        }
    };

    const getRoomIcon = (room) => {
        switch (room.type) {
            case 'branch': return 'fa-laptop-code';
            case 'teachers': return 'fa-chalkboard-teacher';
            case 'hod': return 'fa-user-tie';
            case 'admin': return 'fa-university';
            case 'alumni': return 'fa-graduation-cap';
            default: return 'fa-comments';
        }
    };

    const getRoleBadgeStyle = (role) => {
        switch ((role || '').toLowerCase()) {
            case 'admin': return { bg: '#F3E8FF', color: '#6B21A8', label: 'Admin' };
            case 'hod': return { bg: 'var(--danger-100)', color: 'var(--maroon-700)', label: 'HOD' };
            case 'teacher': return { bg: 'var(--indigo-100)', color: 'var(--indigo-800)', label: 'Faculty' };
            case 'tpo': return { bg: 'var(--warn-100)', color: 'var(--warn-700)', label: 'TPO' };
            case 'alumni': return { bg: 'var(--warn-100)', color: 'var(--warn-700)', label: 'Alumni' };
            default: return { bg: 'var(--ok-100)', color: 'var(--ok-700)', label: 'Student' };
        }
    };

    const filteredRooms = rooms.filter(r => 
        r.name.toLowerCase().includes(searchRoom.toLowerCase()) ||
        getRoomCategory(r).toLowerCase().includes(searchRoom.toLowerCase())
    );

    return (
        <div className={`soet-chat ${mobileRoomsOpen ? 'is-listing' : ''}`} style={{
            display: 'flex',
            height: 'calc(100dvh - 160px)',
            minHeight: '460px',
            backgroundColor: '#ffffff',
            borderRadius: '6px',
            border: '1px solid rgba(12, 39, 71, 0.12)',
            boxShadow: '0 8px 24px rgba(12, 39, 71, 0.08)',
            overflow: 'hidden',
            position: 'relative'
        }}>
            {/* LEFT SIDEBAR: CHANNELS LIST */}
            <div className="soet-chat__rooms" style={{
                width: '320px',
                minWidth: '280px',
                backgroundColor: 'var(--cream-50)',
                borderRight: '1px solid rgba(12, 39, 71, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.3s ease',
                zIndex: 20
            }}>
                {/* Header */}
                <div style={{
                    padding: '18px 20px',
                    borderBottom: '1px solid rgba(12, 39, 71, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#ffffff'
                }}>
                    <div>
                        <h2 style={{
                            margin: 0,
                            fontSize: '1.05rem',
                            fontWeight: 800,
                            color: 'var(--indigo-900)',
                            letterSpacing: '-0.01em',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            <i className="fas fa-comments" style={{ color: 'var(--maroon-700)' }}></i>
                            Chat Channels
                        </h2>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>
                            {rooms.length} accessible channels
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={fetchRooms}
                        title="Refresh channels"
                        aria-label="Refresh channels"
                        style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '6px',
                            border: '1px solid rgba(12, 39, 71, 0.1)',
                            background: '#ffffff',
                            color: 'var(--indigo-900)',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '13px'
                        }}
                    >
                        <i className={`fas fa-sync-alt ${loadingRooms ? 'fa-spin' : ''}`}></i>
                    </button>
                </div>

                {/* Search Bar */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(12, 39, 71, 0.06)' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: '#ffffff',
                        border: '1px solid rgba(12, 39, 71, 0.15)',
                        borderRadius: '6px',
                        padding: '6px 12px'
                    }}>
                        <i className="fas fa-search" style={{ color: 'var(--text-muted)', fontSize: '13px' }}></i>
                        <input
                            type="text"
                            placeholder="Filter channels"
                            aria-label="Filter channels"
                            value={searchRoom}
                            onChange={e => setSearchRoom(e.target.value)}
                            style={{
                                border: 'none',
                                outline: 'none',
                                width: '100%',
                                fontSize: '14px',
                                background: 'transparent',
                                color: 'var(--indigo-900)'
                            }}
                        />
                        {searchRoom && (
                            <button
                                type="button"
                                onClick={() => setSearchRoom('')}
                                style={{ border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                            >
                                <i className="fas fa-times-circle"></i>
                            </button>
                        )}
                    </div>
                </div>

                {/* Rooms List */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
                    {loadingRooms ? (
                        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                            <i className="fas fa-circle-notch fa-spin" style={{ marginRight: '8px', color: 'var(--maroon-700)' }}></i>
                            Loading channels...
                        </div>
                    ) : filteredRooms.length === 0 ? (
                        <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            <i className="fas fa-comment-slash" style={{ fontSize: '24px', marginBottom: '8px', opacity: 0.5 }}></i>
                            <div style={{ fontSize: '14px', fontWeight: 600 }}>No channels found</div>
                            <div style={{ fontSize: '13px', marginTop: '4px' }}>Try a different search or contact admin.</div>
                        </div>
                    ) : (
                        filteredRooms.map(room => {
                            const isSelected = activeRoom?._id === room._id;
                            const category = getRoomCategory(room);
                            const iconClass = getRoomIcon(room);

                            return (
                                <button
                                    type="button"
                                    key={room._id}
                                    aria-current={isSelected ? 'true' : undefined}
                                    onClick={() => {
                                        setActiveRoom(room);
                                        setMobileRoomsOpen(false);
                                    }}
                                    style={{
                                        display: 'flex',
                                        width: '100%',
                                        textAlign: 'left',
                                        alignItems: 'center',
                                        gap: '12px',
                                        padding: '12px 14px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        marginBottom: '4px',
                                        backgroundColor: isSelected ? 'rgba(139, 26, 61, 0.08)' : 'transparent',
                                        border: isSelected ? '1px solid rgba(139, 26, 61, 0.2)' : '1px solid transparent',
                                        transition: 'all 0.15s ease'
                                    }}
                                    onMouseEnter={e => {
                                        if (!isSelected) e.currentTarget.style.backgroundColor = 'rgba(12, 39, 71, 0.04)';
                                    }}
                                    onMouseLeave={e => {
                                        if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                                    }}
                                >
                                    <div style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '6px',
                                        backgroundColor: isSelected ? 'var(--maroon-700)' : 'var(--line)',
                                        color: isSelected ? '#ffffff' : 'var(--indigo-800)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '15px',
                                        flexShrink: 0
                                    }}>
                                        <i className={`fas ${iconClass}`}></i>
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{
                                            fontWeight: isSelected ? 700 : 600,
                                            fontSize: '15px',
                                            color: isSelected ? 'var(--maroon-700)' : 'var(--indigo-900)',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            # {room.name}
                                        </div>
                                        <div style={{
                                            fontSize: '13px',
                                            color: 'var(--text-muted)',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            marginTop: '1px'
                                        }}>
                                            {category}
                                        </div>
                                    </div>
                                    {isSelected && (
                                        <div style={{
                                            width: '6px',
                                            height: '6px',
                                            borderRadius: '50%',
                                            backgroundColor: 'var(--maroon-700)'
                                        }}></div>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>

                {/* User Current Session info */}
                <div style={{
                    padding: '12px 16px',
                    borderTop: '1px solid rgba(12, 39, 71, 0.08)',
                    backgroundColor: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                }}>
                    <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--indigo-900)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '14px'
                    }}>
                        {(user?.name || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--indigo-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {user?.name || 'Authorized Member'}
                        </div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                            {user?.role || 'Guest'}
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: socketConnected ? 'var(--indigo-800)' : 'var(--warn-700)',
                            display: 'inline-block'
                        }}></span>
                        <span style={{
                            fontSize: '13px',
                            color: socketConnected ? 'var(--indigo-800)' : 'var(--warn-700)',
                            fontWeight: 600
                        }}>
                            {socketConnected ? 'Live' : 'Standard'}
                        </span>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE: ACTIVE CHANNEL CHAT AREA */}
            <div className="soet-chat__feed" style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#ffffff',
                minWidth: 0
            }}>
                {activeRoom ? (
                    <>
                        {/* Channel Header */}
                        <div style={{
                            padding: '16px 24px',
                            borderBottom: '1px solid rgba(12, 39, 71, 0.08)',
                            backgroundColor: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            flexWrap: 'wrap'
                        }}>
                            <button type="button" className="soet-chat__back soet-btn soet-btn-secondary soet-btn-sm" onClick={() => setMobileRoomsOpen(true)}>All channels</button>
                            <div>
                                <h3 style={{
                                    margin: 0,
                                    fontSize: '1.15rem',
                                    fontWeight: 800,
                                    color: 'var(--indigo-900)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}>
                                    <span style={{ color: 'var(--maroon-700)' }}>#</span> {activeRoom.name}
                                </h3>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
                                    {getRoomCategory(activeRoom)} • Verified members only
                                </div>
                            </div>

                        </div>

                        {/* Message Feed */}
                        <div style={{
                            flex: 1,
                            padding: '24px',
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                            backgroundColor: 'var(--cream-50)'
                        }}>
                            {loadingMessages ? (
                                <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    <i className="fas fa-circle-notch fa-spin" style={{ fontSize: '24px', color: 'var(--maroon-700)', marginBottom: '8px' }}></i>
                                    <div>Loading message stream...</div>
                                </div>
                            ) : messages.length === 0 ? (
                                <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', maxWidth: '360px' }}>
                                    <div style={{
                                        width: '64px',
                                        height: '64px',
                                        borderRadius: '50%',
                                        backgroundColor: 'var(--line)',
                                        color: 'var(--indigo-800)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '24px',
                                        margin: '0 auto 16px auto'
                                    }}>
                                        <i className="fas fa-comment-dots"></i>
                                    </div>
                                    <h4 style={{ margin: '0 0 6px 0', color: 'var(--indigo-900)', fontSize: '1rem', fontWeight: 700 }}>
                                        No messages in #{activeRoom.name} yet
                                    </h4>
                                    <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5 }}>
                                        Be the first to start the discussion! Send an update, question, or document attachment below.
                                    </p>
                                </div>
                            ) : (
                                messages.map(msg => {
                                    const currentUserId = user?._id || user?.id;
                                    const isMine = Boolean(currentUserId && (msg.sender?._id === currentUserId || msg.sender === currentUserId));
                                    const roleBadge = getRoleBadgeStyle(msg.sender?.role);
                                    const senderInitial = (msg.sender?.name || 'M').charAt(0).toUpperCase();

                                    return (
                                        <div
                                            key={msg._id}
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignSelf: isMine ? 'flex-end' : 'flex-start',
                                                maxWidth: '78%'
                                            }}
                                        >
                                            {/* Sender Header */}
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                marginBottom: '4px',
                                                justifyContent: isMine ? 'flex-end' : 'flex-start'
                                            }}>
                                                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--indigo-900)' }}>
                                                    {isMine ? 'You' : (msg.sender?.name || 'Portal Member')}
                                                </span>
                                                {msg.sender?.role && (
                                                    <span style={{
                                                        fontSize: '12px',
                                                        fontWeight: 700,
                                                        padding: '1px 6px',
                                                        borderRadius: '4px',
                                                        backgroundColor: roleBadge.bg,
                                                        color: roleBadge.color,
                                                        textTransform: 'capitalize'
                                                    }}>
                                                        {roleBadge.label}
                                                    </span>
                                                )}
                                                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>

                                            {/* Bubble */}
                                            <div style={{
                                                padding: '12px 16px',
                                                backgroundColor: msg.deleted
                                                    ? 'var(--line)'
                                                    : (isMine ? 'var(--indigo-900)' : '#ffffff'),
                                                color: msg.deleted
                                                    ? 'var(--text-muted)'
                                                    : (isMine ? '#ffffff' : 'var(--indigo-900)'),
                                                borderRadius: '6px',
                                                borderTopRightRadius: isMine ? '4px' : '16px',
                                                borderTopLeftRadius: !isMine ? '4px' : '16px',
                                                border: msg.deleted
                                                    ? '1px dashed var(--line-strong)'
                                                    : (isMine ? 'none' : '1px solid rgba(12, 39, 71, 0.1)'),
                                                boxShadow: isMine
                                                    ? '0 4px 12px rgba(12, 39, 71, 0.15)'
                                                    : '0 2px 8px rgba(0, 0, 0, 0.04)',
                                                wordBreak: 'break-word',
                                                fontSize: '15px',
                                                lineHeight: 1.5
                                            }}>
                                                {msg.deleted ? (
                                                    <span style={{ fontStyle: 'italic', fontSize: '14px' }}>
                                                        <i className="fas fa-ban" style={{ marginRight: '6px' }}></i>
                                                        This message was deleted
                                                    </span>
                                                ) : (
                                                    <>
                                                        {msg.text && (
                                                            <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                                                        )}

                                                        {msg.attachment && (
                                                            <div style={{ marginTop: msg.text ? '10px' : '0' }}>
                                                                {msg.attachment.match(/\.(jpeg|jpg|png|gif|webp)$/i) ? (
                                                                    <a
                                                                        href={msg.attachment.startsWith('http') ? msg.attachment : msg.attachment}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        style={{ display: 'block', borderRadius: '6px', overflow: 'hidden' }}
                                                                    >
                                                                        <img
                                                                            src={msg.attachment.startsWith('http') ? msg.attachment : msg.attachment}
                                                                            alt="Attachment"
                                                                            style={{
                                                                                maxWidth: '280px',
                                                                                maxHeight: '200px',
                                                                                objectFit: 'cover',
                                                                                borderRadius: '6px',
                                                                                border: '1px solid rgba(0,0,0,0.1)'
                                                                            }}
                                                                        />
                                                                    </a>
                                                                ) : (
                                                                    <a
                                                                        href={msg.attachment.startsWith('http') ? msg.attachment : msg.attachment}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        style={{
                                                                            display: 'inline-flex',
                                                                            alignItems: 'center',
                                                                            gap: '8px',
                                                                            padding: '8px 12px',
                                                                            backgroundColor: isMine ? 'rgba(255,255,255,0.15)' : '#F4F2FA',
                                                                            borderRadius: '6px',
                                                                            color: isMine ? '#ffffff' : 'var(--indigo-800)',
                                                                            textDecoration: 'none',
                                                                            fontSize: '14px',
                                                                            fontWeight: 600
                                                                        }}
                                                                    >
                                                                        <i className="fas fa-file-download"></i>
                                                                        View Document
                                                                    </a>
                                                                )}
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                            </div>

                                            {/* Action bar below message */}
                                            {!msg.deleted && (isMine || user?.role === 'admin') && (
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: isMine ? 'flex-end' : 'flex-start',
                                                    marginTop: '2px'
                                                }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(msg._id)}
                                                        title="Delete message"
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            color: 'var(--maroon-700)',
                                                            cursor: 'pointer',
                                                            fontSize: '13px',
                                                            padding: '2px 6px',
                                                            opacity: 1,
                                                            transition: 'opacity 0.2s'
                                                        }}
                                                    >
                                                        <i className="fas fa-trash-alt" style={{ marginRight: '4px' }}></i>
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* File preview badge before sending */}
                        {file && (
                            <div style={{
                                padding: '8px 20px',
                                backgroundColor: 'var(--warn-100)',
                                borderTop: '1px solid var(--warn-100)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: '14px',
                                color: 'var(--warn-700)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <i className="fas fa-paperclip"></i>
                                    <span>Attached: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(1)} KB)</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFile(null);
                                        if (fileInputRef.current) fileInputRef.current.value = '';
                                    }}
                                    style={{
                                        border: 'none',
                                        background: 'none',
                                        color: 'var(--warn-700)',
                                        cursor: 'pointer',
                                        fontWeight: 700
                                    }}
                                >
                                    <i className="fas fa-times"></i>
                                </button>
                            </div>
                        )}

                        {/* Composer Form */}
                        <form
                            onSubmit={handleSend}
                            style={{
                                padding: '16px 20px',
                                borderTop: '1px solid rgba(12, 39, 71, 0.08)',
                                backgroundColor: '#ffffff',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px'
                            }}
                        >
                            {/* Attachment Button */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={e => setFile(e.target.files[0] || null)}
                                className="soet-file"
                                aria-label="Attach a file"
                                id="chat-file-input"
                            />
                            <label
                                htmlFor="chat-file-input"
                                title="Attach file or image"
                                style={{
                                    width: '42px',
                                    height: '42px',
                                    borderRadius: '6px',
                                    border: '1px solid rgba(12, 39, 71, 0.15)',
                                    backgroundColor: file ? 'var(--maroon-700)' : 'var(--cream-50)',
                                    color: file ? '#ffffff' : 'var(--indigo-900)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    flexShrink: 0,
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <i className="fas fa-paperclip"></i>
                            </label>

                            {/* Text Input */}
                            <div style={{ flex: 1, position: 'relative' }}>
                                <input
                                    type="text"
                                    value={text}
                                    onChange={e => setText(e.target.value)}
                                    placeholder={`Message #${activeRoom.name}...`}
                                    disabled={isSending}
                                    style={{
                                        width: '100%',
                                        padding: '12px 18px',
                                        borderRadius: '6px',
                                        border: '1.5px solid rgba(12, 39, 71, 0.18)',
                                        fontSize: '15px',
                                        outline: 'none',
                                        boxSizing: 'border-box',
                                        color: 'var(--indigo-900)',
                                        transition: 'border-color 0.2s ease'
                                    }}
                                    onFocus={e => e.target.style.borderColor = 'var(--maroon-700)'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(12, 39, 71, 0.18)'}
                                />
                            </div>

                            {/* Send Button */}
                            <button
                                type="submit"
                                disabled={isSending || (!text.trim() && !file)}
                                style={{
                                    height: '44px',
                                    padding: '0 20px',
                                    borderRadius: '6px',
                                    backgroundColor: 'var(--maroon-700)',
                                    color: '#ffffff',
                                    border: 'none',
                                    fontWeight: 700,
                                    fontSize: '15px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    cursor: (isSending || (!text.trim() && !file)) ? 'not-allowed' : 'pointer',
                                    opacity: (isSending || (!text.trim() && !file)) ? 0.6 : 1,
                                    flexShrink: 0,
                                    boxShadow: 'none',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                {isSending ? (
                                    <i className="fas fa-circle-notch fa-spin"></i>
                                ) : (
                                    <>
                                        <span>Send</span>
                                        <i className="fas fa-paper-plane" style={{ fontSize: '13px' }}></i>
                                    </>
                                )}
                            </button>
                        </form>
                    </>
                ) : (
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-muted)',
                        padding: '40px'
                    }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--line)',
                            color: 'var(--indigo-800)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '32px',
                            marginBottom: '16px'
                        }}>
                            <i className="fas fa-comments"></i>
                        </div>
                        <h3 style={{ margin: '0 0 8px 0', color: 'var(--indigo-900)', fontSize: '1.25rem' }}>Select a Channel</h3>
                        <p style={{ margin: 0, fontSize: '15px', maxWidth: '360px', textAlign: 'center' }}>
                            Choose any departmental, faculty, or campus channel from the sidebar to view conversations.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
