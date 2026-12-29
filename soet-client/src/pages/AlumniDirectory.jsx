import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/shared/DashboardLayout';
import { safeHref } from '../utils/safeHref';
import { getRoleNavItems } from '../utils/dashboardNav';
import { resolveAssetUrl } from '../utils/assetUrl';

const API_URL = import.meta.env.VITE_API_BASE_URL || '';

export default function AlumniDirectory({ isEmbedded = false }) {
    const { user, api } = useAuth();
    const [alumni, setAlumni] = useState([]);
    const [filters, setFilters] = useState({ branch: '', passingYear: '', company: '', location: '' });
    const [branches, setBranches] = useState([]);
    const [mentorshipAlumniId, setMentorshipAlumniId] = useState(null);
    const [mentorshipMessage, setMentorshipMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const navItems = getRoleNavItems(user?.role, 'alumni-directory');

    useEffect(() => {
        api.get('/branches').then(res => setBranches(res.data)).catch(() => {});
        fetchDirectory();
    }, []);

    const fetchDirectory = async () => {
        setLoading(true);
        try {
            const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
            const res = await api.get('/alumni/directory', { params });
            setAlumni(res.data);
        } catch (err) {
            toast.error('Failed to load directory');
        } finally {
            setLoading(false);
        }
    };

    const submitMentorship = async (e) => {
        e.preventDefault();
        try {
            await api.post('/alumni/mentorship', { alumniId: mentorshipAlumniId, message: mentorshipMessage });
            toast.success('Mentorship request sent!');
            setMentorshipAlumniId(null);
            setMentorshipMessage('');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to send request');
        }
    };

    const content = (
        <div>
            {/* Filters Bar */}
            <div
                style={{
                    background: '#ffffff',
                    borderRadius: '6px',
                    border: '1px solid var(--line)',
                    padding: '20px 24px',
                    marginBottom: '24px',
                    boxShadow: 'none'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', fontWeight: 700, color: 'var(--indigo-900)', fontSize: '15px' }}>
                    <i className="fas fa-search" style={{ color: 'var(--indigo-800)' }} />
                    <span>Find alumni</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'flex-end' }}>
                    <div>
                        <label htmlFor="alumnidirectory-field-1" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Department</label>
                        <select id="alumnidirectory-field-1"
                            value={filters.branch}
                            onChange={e => setFilters({ ...filters, branch: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        >
                            <option value="">All branches</option>
                            {branches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="alumnidirectory-field-2" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Passing year</label>
                        <input id="alumnidirectory-field-2"
                            type="number"
                            placeholder="e.g. 2022"
                            value={filters.passingYear}
                            onChange={e => setFilters({ ...filters, passingYear: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div>
                        <label htmlFor="alumnidirectory-field-3" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>Company</label>
                        <input id="alumnidirectory-field-3"
                            type="text"
                            placeholder="e.g. Google, TCS, Infosys"
                            value={filters.company}
                            onChange={e => setFilters({ ...filters, company: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div>
                        <label htmlFor="alumnidirectory-field-4" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-body)', marginBottom: '4px' }}>City</label>
                        <input id="alumnidirectory-field-4"
                            type="text"
                            placeholder="e.g. Bangalore, Indore, Pune"
                            value={filters.location}
                            onChange={e => setFilters({ ...filters, location: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--line-strong)', fontSize: '14px', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div>
                        <button
                            type="button"
                            onClick={fetchDirectory}
                            style={{
                                width: '100%',
                                padding: '9px 16px',
                                background: 'var(--indigo-900)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '6px',
                                fontWeight: 700,
                                fontSize: '14px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px'
                            }}
                        >
                            <i className="fas fa-search" /> Show alumni
                        </button>
                    </div>
                </div>
            </div>

            {loading && (
                <div style={{ padding: '40px', textAlign: 'center' }}>
                    <i className="fas fa-circle-notch fa-spin fa-2x" style={{ color: 'var(--indigo-900)', marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontWeight: 600, color: 'var(--indigo-900)' }}>Loading alumni</p>
                </div>
            )}

            {/* Alumni Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                {alumni.map(a => (
                    <div
                        key={a._id}
                        style={{
                            background: '#ffffff',
                            borderRadius: '6px',
                            border: '1px solid var(--line)',
                            padding: '20px',
                            boxShadow: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <div>
                            <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '14px' }}>
                                {a.photo ? (
                                    <img
                                        src={resolveAssetUrl(a.photo)}
                                        alt={a.user?.name}
                                        style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--line-strong)' }}
                                    />
                                ) : (
                                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--indigo-100)', color: 'var(--indigo-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 800 }}>
                                        {(a.user?.name || 'A').charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div>
                                    <h2 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 800, color: 'var(--indigo-900)' }}>
                                        {a.user?.name || 'Graduate'}
                                    </h2>
                                    <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: 'var(--text-body)' }}>
                                        {a.role}{a.company ? ` @ ${a.company}` : ''}
                                    </p>
                                    <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                                        {a.branch?.name} • Class of {a.passingYear}
                                    </p>
                                </div>
                            </div>

                            {a.location && (
                                <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <i className="fas fa-map-marker-alt" style={{ color: 'var(--danger-700)' }} /> {a.location}
                                </p>
                            )}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--line)' }}>
                            {safeHref(a.linkedin) ? (
                                <a
                                    href={safeHref(a.linkedin)}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        fontSize: '13px',
                                        color: '#0A66C2',
                                        textDecoration: 'none',
                                        fontWeight: 600
                                    }}
                                >
                                    <i className="fab fa-linkedin" /> Profile
                                </a>
                            ) : <span />}

                            {user?.role === 'student' && (
                                <button
                                    onClick={() => setMentorshipAlumniId(a.user?._id || a.user)}
                                    style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        padding: '6px 12px',
                                        background: 'var(--indigo-100)',
                                        color: 'var(--indigo-800)',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}
                                >
                                    <i className="fas fa-hands-helping" /> Ask for mentorship
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {!loading && alumni.length === 0 && (
                <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', padding: '48px', textAlign: 'center', color: 'var(--text-muted)', marginTop: '20px' }}>
                    <i className="fas fa-user-friends fa-3x" style={{ color: 'var(--line-strong)', marginBottom: '12px', display: 'block' }} />
                    <h2 style={{ margin: '0 0 6px 0', color: 'var(--indigo-900)', fontSize: '16px', fontWeight: 700 }}>No alumni match</h2>
                    <p style={{ margin: 0, fontSize: '14px' }}>Try broadening your search or choosing a different branch filter.</p>
                </div>
            )}

            {/* Mentorship Modal */}
            {mentorshipAlumniId && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(20, 16, 58, 0.65)',
                        backdropFilter: 'blur(3px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '20px'
                    }}
                >
                    <div
                        style={{
                            background: '#ffffff',
                            borderRadius: '6px',
                            padding: '28px',
                            width: '100%',
                            maxWidth: '500px',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, color: 'var(--indigo-900)', fontSize: '18px', fontWeight: 800 }}>
                                Ask for mentorship
                            </h3>
                            <button
                                onClick={() => setMentorshipAlumniId(null)}
                                style={{ background: 'none', border: 'none', fontSize: '20px', color: 'var(--text-muted)', cursor: 'pointer' }}
                            >
                                &times;
                            </button>
                        </div>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '0 0 16px 0', lineHeight: 1.5 }}>
                            Introduce yourself, mention your semester and branch, and explain what career guidance or advice you would like to receive.
                        </p>
                        <form onSubmit={submitMentorship}>
                            <textarea
                                required
                                placeholder="Hi, I am currently studying in Semester 4 CSE at SoET. I would love some guidance on..."
                                value={mentorshipMessage} maxLength={2000}
                                onChange={e => setMentorshipMessage(e.target.value)}
                                style={{
                                    width: '100%',
                                    height: '130px',
                                    padding: '12px',
                                    border: '1px solid var(--line-strong)',
                                    borderRadius: '6px',
                                    resize: 'vertical',
                                    boxSizing: 'border-box',
                                    fontSize: '14px'
                                }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                                <button
                                    type="button"
                                    onClick={() => setMentorshipAlumniId(null)}
                                    style={{ padding: '8px 16px', background: 'var(--line)', color: 'var(--text-body)', border: 'none', borderRadius: '6px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{ padding: '8px 18px', background: 'var(--indigo-900)', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }}
                                >
                                    Send request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );

    if (isEmbedded) {
        return content;
    }

    return (
        <DashboardLayout
            title="Alumni directory"
            subtitle="Connect with graduates, network across industry domains, and seek mentorship"
            navItems={navItems}
            activeKey="alumni-directory"
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to="/chat"
                        id="alumni-dir-chat-btn"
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
