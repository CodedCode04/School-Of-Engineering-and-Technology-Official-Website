import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';

const ROLE_LABELS = { hod: 'Head of department', tpo: 'Placement officer', teacher: 'Faculty' };

export default function ChatModeration() {
    const { api } = useAuth();
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);

    const navItems = getRoleNavItems('admin', 'chat-moderation');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
        } catch (error) {
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const handleBlock = async (userId, blocked) => {
        try {
            await api.put(`/admin/users/${userId}/chat-block`, { 
                blocked, 
                reason: blocked ? 'Violated chat guidelines' : '',
                until: blocked ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) : null
            });
            toast.success(`User chat privileges ${blocked ? 'suspended' : 'restored'}`);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update chat block');
        }
    };

    const filteredUsers = users.filter(u => {
        if (u.role === 'admin') return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            (u.name && u.name.toLowerCase().includes(q)) ||
            (u.email && u.email.toLowerCase().includes(q)) ||
            (u.role && u.role.toLowerCase().includes(q))
        );
    });

    return (
        <DashboardLayout
            title="Chat moderation"
            subtitle="Manage room communication privileges, handle user suspensions, and enforce guidelines"
            navItems={navItems}
            activeKey="chat-moderation"
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to="/chat"
                        id="chat-mod-open-btn"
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
                        <span>Open chat</span>
                        <span style={{
                            background: 'var(--ok-700)',
                            color: '#fff',
                            fontSize: '12px',
                            padding: '2px 5px',
                            borderRadius: '6px',
                            textTransform: 'capitalize'
                        }}>Live</span>
                    </Link>
                </div>
            }
        >
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                {/* Search Bar */}
                <div
                    style={{
                        background: '#ffffff',
                        borderRadius: '6px',
                        border: '1px solid var(--line)',
                        padding: '18px 24px',
                        marginBottom: '20px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '14px',
                        boxShadow: 'none'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: 'var(--indigo-900)', fontSize: '15px' }}>
                        <i className="fas fa-user-shield" style={{ color: 'var(--warn-700)' }} />
                        <span>Who can chat</span>
                    </div>

                    <div style={{ position: 'relative', minWidth: '280px' }}>
                        <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }} />
                        <input
                            type="text"
                            placeholder="Search by name, email, or role..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 12px 8px 34px',
                                borderRadius: '6px',
                                border: '1px solid var(--line-strong)',
                                fontSize: '14px',
                                outline: 'none',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>
                </div>

                {/* Table */}
                <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', overflow: 'hidden', boxShadow: 'none' }}>
                    <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--indigo-900)' }}>
                            Showing {filteredUsers.length} active users
                        </span>
                        {loading && (
                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                <i className="fas fa-circle-notch fa-spin" /> Updating...
                            </span>
                        )}
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: 'var(--cream-50)', borderBottom: '1px solid var(--line-strong)', color: 'var(--text-body)', fontWeight: 700 }}>
                                    <th style={{ padding: '12px 20px' }}>User</th>
                                    <th style={{ padding: '12px 20px' }}>Email</th>
                                    <th style={{ padding: '12px 20px' }}>Role</th>
                                    <th style={{ padding: '12px 20px' }}>Chat access</th>
                                    <th style={{ padding: '12px 20px', textAlign: 'right' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map(u => {
                                    const isBlocked = u.chatBlock?.blocked;
                                    return (
                                        <tr key={u._id} style={{ borderBottom: '1px solid var(--line)' }}>
                                            <td style={{ padding: '14px 20px' }}>
                                                <div style={{ fontWeight: 700, color: 'var(--indigo-900)' }}>{u.name}</div>
                                                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>ID: {u._id}</div>
                                            </td>
                                            <td style={{ padding: '14px 20px', color: 'var(--text-body)' }}>
                                                {u.email}
                                            </td>
                                            <td style={{ padding: '14px 20px' }}>
                                                <span style={{ background: 'var(--indigo-100)', color: 'var(--indigo-800)', padding: '3px 8px', borderRadius: '6px', fontSize: '13px', fontWeight: 700, textTransform: 'capitalize' }}>
                                                    {ROLE_LABELS[u.role] || u.role}
                                                </span>
                                            </td>
                                            <td style={{ padding: '14px 20px' }}>
                                                {isBlocked ? (
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'var(--danger-100)', color: 'var(--danger-700)', border: '1px solid var(--danger-100)', padding: '3px 8px', borderRadius: '6px', fontSize: '13px', fontWeight: 700 }}>
                                                        <i className="fas fa-ban" /> Blocked {u.chatBlock.until ? `until ${new Date(u.chatBlock.until).toLocaleDateString()}` : ''}
                                                    </span>
                                                ) : (
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'var(--ok-100)', color: 'var(--ok-700)', border: '1px solid var(--ok-100)', padding: '3px 8px', borderRadius: '6px', fontSize: '13px', fontWeight: 700 }}>
                                                        <i className="fas fa-check-circle" /> Can chat
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                                                {isBlocked ? (
                                                    <button
                                                        onClick={() => handleBlock(u._id, false)}
                                                        style={{
                                                            padding: '6px 14px',
                                                            background: 'var(--indigo-800)',
                                                            color: '#fff',
                                                            border: 'none',
                                                            borderRadius: '6px',
                                                            fontWeight: 600,
                                                            fontSize: '13px',
                                                            cursor: 'pointer',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '5px'
                                                        }}
                                                    >
                                                        <i className="fas fa-unlock" /> Restore access
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleBlock(u._id, true)}
                                                        style={{
                                                            padding: '6px 14px',
                                                            background: 'var(--danger-700)',
                                                            color: '#fff',
                                                            border: 'none',
                                                            borderRadius: '6px',
                                                            fontWeight: 600,
                                                            fontSize: '13px',
                                                            cursor: 'pointer',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '5px'
                                                        }}
                                                    >
                                                        <i className="fas fa-ban" /> Suspend chat
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}

                                {filteredUsers.length === 0 && (
                                    <tr>
                                        <td colSpan="5" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                            <i className="fas fa-user-check fa-2x" style={{ marginBottom: '8px', display: 'block', color: 'var(--line-strong)' }} />
                                            No user accounts match current search criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
