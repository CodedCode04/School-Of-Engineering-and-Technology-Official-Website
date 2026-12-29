import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';
import toast from 'react-hot-toast';

export default function SendNotificationPage() {
    const { user, api } = useAuth();
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [type, setType] = useState('official');
    const [scope, setScope] = useState(user?.role === 'hod' ? 'branch' : 'all');
    const [targetRole, setTargetRole] = useState('student');
    const [branches, setBranches] = useState([]);
    const [selectedBranch, setSelectedBranch] = useState('');
    const [targetUserId, setTargetUserId] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const navItems = getRoleNavItems(user?.role, 'send-notification');

    useEffect(() => {
        if (!['admin', 'hod', 'tpo'].includes(user?.role)) {
            navigate('/');
            return;
        }
        api.get('/branches').then(res => setBranches(res.data)).catch(console.error);
    }, [user, navigate, api]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const target = { scope };
            if (scope === 'role') target.role = targetRole;
            if (scope === 'branch') target.branch = user?.role === 'hod' ? (user.branch?._id || user.branch) : selectedBranch;
            if (scope === 'user') target.user = targetUserId;

            await api.post('/notifications', {
                title,
                message,
                type,
                target
            });

            toast.success("Notification dispatched successfully!");
            navigate('/notifications');
        } catch (error) {
            toast.error(error.response?.data?.details?.[0]?.message || error.response?.data?.error || "Failed to send notification");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <DashboardLayout
            title="Send a notice"
            subtitle="Broadcast official notices, targeted branch circulars, and role announcements"
            navItems={navItems}
            activeKey="send-notification"
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to="/chat"
                        id="send-notif-chat-btn"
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

                    <Link
                        to="/notifications"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '7px',
                            padding: '8px 14px',
                            background: 'var(--line)',
                            color: 'var(--indigo-900)',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '14px',
                            textDecoration: 'none',
                            border: '1px solid var(--line-strong)'
                        }}
                    >
                        <i className="fas fa-list" />
                        <span>All notices</span>
                    </Link>
                </div>
            }
        >
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div
                    style={{
                        background: '#ffffff',
                        borderRadius: '6px',
                        border: '1px solid var(--line)',
                        padding: '32px',
                        boxShadow: 'none'
                    }}
                >
                    <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: '16px', marginBottom: '24px' }}>
                        <h2 style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: 800, color: 'var(--indigo-900)' }}>
                            New notice
                        </h2>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)' }}>
                            Specify your audience target and compose the message contents.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <label htmlFor="sendnotificationpage-field-1" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                Title <span style={{ color: 'var(--danger-700)' }}>*</span>
                            </label>
                            <input id="sendnotificationpage-field-1"
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="e.g. End Semester Exam Timetable Announcement"
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px 14px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--line-strong)',
                                    fontSize: '15px',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div>
                            <label htmlFor="sendnotificationpage-field-2" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                Message <span style={{ color: 'var(--danger-700)' }}>*</span>
                            </label>
                            <textarea id="sendnotificationpage-field-2"
                                value={message}
                                onChange={e => setMessage(e.target.value)}
                                placeholder="Enter detailed message text for students, faculty, or department..."
                                required
                                rows="5"
                                style={{
                                    width: '100%',
                                    padding: '10px 14px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--line-strong)',
                                    fontSize: '15px',
                                    boxSizing: 'border-box',
                                    resize: 'vertical'
                                }}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                                <label htmlFor="sendnotificationpage-field-3" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    Category
                                </label>
                                <select id="sendnotificationpage-field-3"
                                    value={type}
                                    onChange={e => setType(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--line-strong)',
                                        fontSize: '15px',
                                        boxSizing: 'border-box'
                                    }}
                                >
                                    <option value="official">Circular</option>
                                    <option value="branch">One branch</option>
                                    <option value="personal">Personal</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="sendnotificationpage-field-4" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    Send to
                                </label>
                                <select id="sendnotificationpage-field-4"
                                    value={scope}
                                    onChange={e => setScope(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--line-strong)',
                                        fontSize: '15px',
                                        boxSizing: 'border-box'
                                    }}
                                >
                                    {user?.role !== 'hod' && <option value="all">Everyone</option>}
                                    {user?.role !== 'hod' && <option value="role">One role</option>}
                                    <option value="branch">{user?.role === 'hod' ? 'My branch' : 'One branch'}</option>
                                    <option value="user">One person</option>
                                </select>
                            </div>
                        </div>

                        {scope === 'role' && (
                            <div>
                                <label htmlFor="sendnotificationpage-field-5" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    Role
                                </label>
                                <select id="sendnotificationpage-field-5"
                                    value={targetRole}
                                    onChange={e => setTargetRole(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--line-strong)',
                                        fontSize: '15px',
                                        boxSizing: 'border-box'
                                    }}
                                >
                                    <option value="student">Students</option>
                                    <option value="teacher">Faculty</option>
                                    <option value="alumni">Alumni</option>
                                    <option value="hod">Heads of department</option>
                                </select>
                            </div>
                        )}

                        {scope === 'branch' && user?.role !== 'hod' && (
                            <div>
                                <label htmlFor="sendnotificationpage-field-6" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    Branch
                                </label>
                                <select id="sendnotificationpage-field-6"
                                    value={selectedBranch}
                                    onChange={e => setSelectedBranch(e.target.value)}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--line-strong)',
                                        fontSize: '15px',
                                        boxSizing: 'border-box'
                                    }}
                                >
                                    <option value="">Select branch...</option>
                                    {branches.map(b => (
                                        <option key={b._id} value={b._id}>{b.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {scope === 'user' && (
                            <div>
                                <label htmlFor="sendnotificationpage-field-7" style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: 'var(--indigo-900)', marginBottom: '6px' }}>
                                    User ID
                                </label>
                                <input id="sendnotificationpage-field-7"
                                    type="text"
                                    value={targetUserId}
                                    onChange={e => setTargetUserId(e.target.value)}
                                    placeholder="Paste the person’s user ID"
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        borderRadius: '6px',
                                        border: '1px solid var(--line-strong)',
                                        fontSize: '15px',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                            <button
                                type="submit"
                                disabled={submitting}
                                style={{
                                    padding: '12px 28px',
                                    background: 'var(--indigo-900)',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontWeight: 700,
                                    fontSize: '15px',
                                    cursor: submitting ? 'not-allowed' : 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxShadow: 'none'
                                }}
                            >
                                {submitting ? (
                                    <>
                                        <i className="fas fa-circle-notch fa-spin" /> Dispatching...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-paper-plane" /> Send notice
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate('/notifications')}
                                style={{
                                    padding: '12px 20px',
                                    background: 'var(--line)',
                                    color: 'var(--text-body)',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontWeight: 600,
                                    fontSize: '15px',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
}
