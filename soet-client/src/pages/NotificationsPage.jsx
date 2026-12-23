import React, { useState } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
    const { notifications, markAsRead, markAllRead, fetchNotifications } = useNotifications();
    const { user, api } = useAuth();
    const [filter, setFilter] = useState('all');

    const [editingNotification, setEditingNotification] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editMessage, setEditMessage] = useState('');

    const navItems = getRoleNavItems(user?.role, 'notifications');

    const handleRead = (id, isRead) => {
        if (!isRead) markAsRead(id);
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('Delete this notification?')) return;
        try {
            await api.delete(`/notifications/${id}`);
            toast.success('Notification deleted');
            fetchNotifications();
        } catch (err) {
            console.error("Failed to delete", err);
            toast.error('Failed to delete notification');
        }
    };

    const handleEditClick = (n, e) => {
        e.stopPropagation();
        setEditingNotification(n._id);
        setEditTitle(n.title);
        setEditMessage(n.message);
    };

    const handleEditSubmit = async (e, id) => {
        e.preventDefault();
        try {
            await api.put(`/notifications/${id}`, { title: editTitle, message: editMessage });
            setEditingNotification(null);
            toast.success('Notification updated');
            fetchNotifications();
        } catch (err) {
            console.error("Failed to update", err);
            toast.error('Failed to update notification');
        }
    };

    const filtered = notifications.filter(n => {
        const isRead = n.readBy?.includes(user?._id);
        if (filter === 'unread') return !isRead;
        if (filter === 'read') return isRead;
        return true;
    });

    const getTypeBadge = (type) => {
        switch (type) {
            case 'official':
                return { bg: 'var(--indigo-100)', color: 'var(--indigo-800)', icon: 'fa-bullhorn', label: 'Official' };
            case 'branch':
                return { bg: 'var(--ok-100)', color: 'var(--ok-700)', icon: 'fa-building', label: 'Branch' };
            case 'personal':
                return { bg: 'var(--warn-100)', color: 'var(--warn-700)', icon: 'fa-user', label: 'Personal' };
            default:
                return { bg: 'var(--line)', color: 'var(--text-body)', icon: 'fa-bell', label: 'Notice' };
        }
    };

    return (
        <DashboardLayout
            title="Notices"
            subtitle="Official bulletins, academic circulars, and departmental messages"
            navItems={navItems}
            activeKey="notifications"
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to="/chat"
                        id="notifications-chat-btn"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '7px',
                            padding: '8px 14px',
                            background: 'var(--indigo-800)',
                            color: '#ffffff',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '14px',
                            textDecoration: 'none',
                            boxShadow: 'none',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <i className="fas fa-comments" />
                        <span>Chat</span>
                        <span style={{
                            background: 'var(--ok-700)',
                            color: '#fff',
                            fontSize: '12px',
                            padding: '2px 5px',
                            borderRadius: '6px',
                            textTransform: 'capitalize'
                        }}>Live</span>
                    </Link>

                    {['admin', 'hod', 'tpo'].includes(user?.role) && (
                        <Link
                            to="/notifications/send"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '7px',
                                padding: '8px 14px',
                                background: 'var(--indigo-900)',
                                color: '#ffffff',
                                borderRadius: '6px',
                                fontWeight: 600,
                                fontSize: '14px',
                                textDecoration: 'none'
                            }}
                        >
                            <i className="fas fa-paper-plane" />
                            <span>Send a notice</span>
                        </Link>
                    )}
                </div>
            }
        >
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                {/* Controls Bar */}
                <div
                    style={{
                        background: '#ffffff',
                        borderRadius: '6px',
                        border: '1px solid var(--line)',
                        padding: '16px 20px',
                        marginBottom: '20px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                        boxShadow: 'none'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)' }}>Filter View:</span>
                        <select
                            aria-label="Filter notifications"
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                            style={{
                                padding: '7px 12px',
                                borderRadius: '6px',
                                border: '1px solid var(--line-strong)',
                                fontSize: '14px',
                                color: 'var(--indigo-900)',
                                outline: 'none'
                            }}
                        >
                            <option value="all">All Notifications ({notifications.length})</option>
                            <option value="unread">Unread</option>
                            <option value="read">Read</option>
                        </select>
                    </div>

                    <button
                        onClick={markAllRead}
                        style={{
                            padding: '7px 16px',
                            background: 'var(--line)',
                            color: 'var(--indigo-900)',
                            border: '1px solid var(--line-strong)',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                    >
                        <i className="fas fa-check-double" /> Mark all as read
                    </button>
                </div>

                {/* Notifications List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {filtered.length === 0 ? (
                        <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            <i className="fas fa-bell-slash fa-3x" style={{ color: 'var(--line-strong)', marginBottom: '12px', display: 'block' }} />
                            <h3 style={{ margin: '0 0 6px 0', color: 'var(--indigo-900)', fontSize: '16px', fontWeight: 700 }}>No notices</h3>
                            <p style={{ margin: 0, fontSize: '14px' }}>You are completely caught up with announcements and alerts.</p>
                        </div>
                    ) : (
                        filtered.map(n => {
                            const isRead = n.readBy?.includes(user?._id);
                            const isSender = n.sender?._id === user?._id || user?.role === 'admin';
                            const badge = getTypeBadge(n.type);

                            if (editingNotification === n._id) {
                                return (
                                    <div key={n._id} style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--indigo-800)', padding: '20px', boxShadow: 'none' }}>
                                        <form onSubmit={(e) => handleEditSubmit(e, n._id)} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            <input
                                                type="text"
                                                value={editTitle}
                                                onChange={e => setEditTitle(e.target.value)}
                                                required
                                                style={{ padding: '10px 14px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '15px', fontWeight: 600 }}
                                            />
                                            <textarea
                                                value={editMessage}
                                                onChange={e => setEditMessage(e.target.value)}
                                                required
                                                rows="3"
                                                style={{ padding: '10px 14px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', resize: 'vertical' }}
                                            />
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button type="submit" style={{ padding: '8px 16px', background: 'var(--indigo-800)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                                                    Save changes
                                                </button>
                                                <button type="button" onClick={() => setEditingNotification(null)} style={{ padding: '8px 16px', background: 'var(--text-muted)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                );
                            }

                            return (
                                <div
                                    key={n._id}
                                    onClick={() => handleRead(n._id, isRead)}
                                    style={{
                                        background: isRead ? '#ffffff' : '#F8F9FE',
                                        borderRadius: '6px',
                                        border: '1px solid',
                                        borderColor: isRead ? 'var(--line)' : 'var(--indigo-100)',
                                        padding: '18px 20px',
                                        cursor: isRead ? 'default' : 'pointer',
                                        boxShadow: isRead ? '0 1px 3px rgba(0,0,0,0.02)' : '0 2px 6px rgba(79, 70, 229, 0.06)',
                                        transition: 'all 0.15s ease',
                                        position: 'relative'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '14px', marginBottom: '8px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                            <span
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                    padding: '3px 8px',
                                                    borderRadius: '6px',
                                                    fontSize: '13px',
                                                    fontWeight: 700,
                                                    background: badge.bg,
                                                    color: badge.color
                                                }}
                                            >
                                                <i className={`fas ${badge.icon}`} /> {badge.label}
                                            </span>

                                            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: isRead ? 700 : 800, color: 'var(--indigo-900)' }}>
                                                {n.title}
                                            </h4>

                                            {!isRead && (
                                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--indigo-800)', display: 'inline-block' }} title="Unread" />
                                            )}
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            {isSender && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleEditClick(n, e)}
                                                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', fontSize: '14px' }}
                                                        title="Edit notification"
                                                    >
                                                        <i className="fas fa-edit" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleDelete(n._id, e)}
                                                        style={{ background: 'none', border: 'none', color: 'var(--danger-700)', cursor: 'pointer', padding: '4px', fontSize: '14px' }}
                                                        title="Delete notification"
                                                    >
                                                        <i className="fas fa-trash-alt" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: 'var(--text-body)', lineHeight: 1.5 }}>
                                        {n.message}
                                    </p>

                                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <span><i className="fas fa-clock" /> {new Date(n.createdAt).toLocaleString()}</span>
                                        <span>•</span>
                                        <span><i className="fas fa-user-circle" /> {n.sender?.name || 'System'}</span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
