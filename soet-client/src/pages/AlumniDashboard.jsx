import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Routes, Route, useLocation, useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';

import AlumniProfileCompletion from './AlumniProfileCompletion';
import AlumniDirectory from './AlumniDirectory';
import JobReferrals from './JobReferrals';
import MentorshipRequests from './MentorshipRequests';
import SuccessStories from './SuccessStories';

export default function AlumniDashboard() {
    const { user, logout, api } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    // Determine active key from subpath
    let activeKey = 'directory';
    if (location.pathname.includes('/jobs')) activeKey = 'jobs';
    else if (location.pathname.includes('/mentorship')) activeKey = 'mentorship';
    else if (location.pathname.includes('/stories')) activeKey = 'stories';
    else if (location.pathname.includes('/edit-profile')) activeKey = 'edit-profile';

    const navItems = getRoleNavItems('alumni', activeKey);

    useEffect(() => {
        if (user?.role !== 'alumni') {
            navigate('/');
            return;
        }

        api.get('/alumni/profile')
            .then(res => {
                setProfile(res.data);
                setLoading(false);
            })
            .catch(() => {
                setLoading(false);
            });
    }, [user, navigate, api]);

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--cream-50)' }}>
                <div style={{ textAlign: 'center' }}>
                    <i className="fas fa-circle-notch fa-spin fa-2x" style={{ color: 'var(--indigo-900)', marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontWeight: 600, color: 'var(--indigo-900)' }}>Loading</p>
                </div>
            </div>
        );
    }

    if (!profile) {
        return <AlumniProfileCompletion onComplete={() => window.location.reload()} />;
    }

    if (user?.status !== 'approved') {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream-50)', padding: '20px' }}>
                <div style={{ background: '#ffffff', borderRadius: '6px', border: '1px solid var(--line)', padding: '40px', maxWidth: '500px', width: '100%', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--warn-100)', color: 'var(--warn-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', margin: '0 auto 16px auto' }}>
                        <i className="fas fa-clock" />
                    </div>
                    <h2 style={{ color: 'var(--indigo-900)', margin: '0 0 10px 0', fontSize: '22px', fontWeight: 800 }}>
                        Waiting for verification
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: 1.5, margin: '0 0 24px 0' }}>
                        Your alumni registration has been submitted and is awaiting administrator verification. You will receive access to the portal once approved.
                    </p>
                    <button
                        onClick={logout}
                        style={{
                            padding: '10px 24px',
                            background: 'var(--danger-700)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '15px',
                            cursor: 'pointer'
                        }}
                    >
                        Logout
                    </button>
                </div>
            </div>
        );
    }

    return (
        <DashboardLayout
            title="Alumni network"
            subtitle="Connect with graduates, share opportunities, mentor students, and share milestones"
            navItems={navItems}
            activeKey={activeKey}
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to="/chat"
                        id="alumni-chat-btn"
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
            <Routes>
                <Route path="/" element={<AlumniDirectory isEmbedded={true} />} />
                <Route path="/jobs" element={<JobReferrals isEmbedded={true} />} />
                <Route path="/mentorship" element={<MentorshipRequests isEmbedded={true} />} />
                <Route path="/stories" element={<SuccessStories isEmbedded={true} />} />
                <Route path="/edit-profile" element={<AlumniProfileCompletion onComplete={() => window.location.reload()} />} />
            </Routes>
        </DashboardLayout>
    );
}
