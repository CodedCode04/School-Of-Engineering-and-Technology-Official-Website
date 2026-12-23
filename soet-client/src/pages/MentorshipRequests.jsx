import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';

const STATUS_STYLES = {
    pending:  { bg: 'var(--warn-100)', color: 'var(--warn-700)', border: 'var(--warn-100)', label: 'Waiting for a reply' },
    accepted: { bg: 'var(--ok-100)', color: 'var(--ok-700)', border: 'var(--ok-100)', label: 'Accepted' },
    declined: { bg: 'var(--danger-100)', color: 'var(--danger-700)', border: 'var(--danger-100)', label: 'Declined' },
};

export default function MentorshipRequests({ isEmbedded = false }) {
    const { user, api } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const navItems = getRoleNavItems(user?.role, 'mentorship');

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await api.get('/alumni/mentorship');
            setRequests(res.data);
        } catch (err) {
            toast.error('Failed to load mentorship requests');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/alumni/mentorship/${id}`, { status });
            toast.success(`Request marked as ${status}!`);
            fetchRequests();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to update status');
        }
    };

    const content = (
        <div>
            <div style={{ marginBottom: '20px' }}>
                <h2 style={{ color: 'var(--indigo-900)', margin: '0 0 4px 0', fontSize: '20px', fontWeight: 800 }}>
                    {user?.role === 'alumni' ? 'Incoming Mentorship Requests' : 'My Mentorship Requests'}
                </h2>
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)' }}>
                    {user?.role === 'alumni'
                        ? 'Students seeking your industry guidance, career advice, and interview preparation'
                        : 'Track responses to your mentorship inquiries sent to alumni graduates'
                    }
                </p>
            </div>

            {loading && (
                <div style={{ padding: '40px', textAlign: 'center' }}>
                    <i className="fas fa-circle-notch fa-spin fa-2x" style={{ color: 'var(--indigo-900)', marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontWeight: 600, color: 'var(--indigo-900)' }}>Loading requests</p>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {requests.map(req => {
                    const statusConfig = STATUS_STYLES[req.status] || STATUS_STYLES.pending;
                    return (
                        <div
                            key={req._id}
                            style={{
                                background: '#ffffff',
                                borderRadius: '6px',
                                border: '1px solid var(--line)',
                                padding: '20px 24px',
                                boxShadow: 'none',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                flexWrap: 'wrap',
                                gap: '16px'
                            }}
                        >
                            <div style={{ flex: '1 1 320px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--indigo-100)', color: 'var(--indigo-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '15px' }}>
                                        <i className="fas fa-user" />
                                    </div>
                                    <div>
                                        <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--indigo-900)' }}>
                                            {user?.role === 'alumni' ? req.student?.name : req.alumni?.name}
                                        </h4>
                                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                            {user?.role === 'alumni' ? `Student (${req.student?.email || 'N/A'})` : `Alumni (${req.alumni?.email || 'N/A'})`}
                                        </span>
                                    </div>
                                </div>

                                <blockquote
                                    style={{
                                        margin: '0 0 12px 0',
                                        padding: '10px 14px',
                                        background: 'var(--cream-50)',
                                        borderLeft: '4px solid var(--indigo-900)',
                                        borderRadius: '0 8px 8px 0',
                                        color: 'var(--text-body)',
                                        fontSize: '14px',
                                        lineHeight: 1.5,
                                        fontStyle: 'italic'
                                    }}
                                >
                                    "{req.message}"
                                </blockquote>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span
                                        style={{
                                            padding: '3px 10px',
                                            borderRadius: '6px',
                                            fontSize: '13px',
                                            fontWeight: 700,
                                            background: statusConfig.bg,
                                            color: statusConfig.color,
                                            border: `1px solid ${statusConfig.border}`,
                                            textTransform: 'capitalize'
                                        }}
                                    >
                                        {statusConfig.label}
                                    </span>
                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                        <i className="fas fa-clock" /> {new Date(req.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>

                            {user?.role === 'alumni' && req.status === 'pending' && (
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                                    <button
                                        onClick={() => updateStatus(req._id, 'accepted')}
                                        style={{
                                            padding: '8px 16px',
                                            background: 'var(--indigo-800)',
                                            color: '#ffffff',
                                            border: 'none',
                                            borderRadius: '6px',
                                            fontWeight: 700,
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px'
                                        }}
                                    >
                                        <i className="fas fa-check" /> Accept
                                    </button>
                                    <button
                                        onClick={() => updateStatus(req._id, 'declined')}
                                        style={{
                                            padding: '8px 16px',
                                            background: 'var(--danger-700)',
                                            color: '#ffffff',
                                            border: 'none',
                                            borderRadius: '6px',
                                            fontWeight: 700,
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px'
                                        }}
                                    >
                                        <i className="fas fa-times" /> Decline
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}

                {!loading && requests.length === 0 && (
                    <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <i className="fas fa-hands-helping fa-3x" style={{ color: 'var(--line-strong)', marginBottom: '12px', display: 'block' }} />
                        <h3 style={{ margin: '0 0 6px 0', color: 'var(--indigo-900)', fontSize: '16px', fontWeight: 700 }}>No requests yet</h3>
                        <p style={{ margin: 0, fontSize: '14px' }}>
                            {user?.role === 'alumni' ? 'You have no pending requests from students.' : 'Browse the Alumni Directory to request mentorship.'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );

    if (isEmbedded) {
        return content;
    }

    return (
        <DashboardLayout
            title="Mentorship requests"
            subtitle="Connect 1-on-1 for career planning, industry insights, and academic guidance"
            navItems={navItems}
            activeKey="mentorship"
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to="/chat"
                        id="mentorship-chat-btn"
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
                </div>
            }
        >
            {content}
        </DashboardLayout>
    );
}
