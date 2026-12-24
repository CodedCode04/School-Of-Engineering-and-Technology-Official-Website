import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleNavItems } from '../utils/dashboardNav';
import IdCard from '../components/IdCard';

export default function StudentDocs() {
    const { api } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const navItems = getRoleNavItems('student', 'docs');

    useEffect(() => {
        api.get('/student/profile')
            .then(res => {
                const data = res.data;
                if (!data || data.verificationStatus === 'not_submitted' || data.verificationStatus === 'rejected') {
                    navigate('/student/profile-completion');
                } else if (data.verificationStatus === 'pending') {
                    navigate('/student/verification-pending');
                } else {
                    setProfile(data);
                    setLoading(false);
                }
            })
            .catch(err => {
                console.error("Failed to load profile", err);
                navigate('/student-dashboard');
            });
    }, [api, navigate]);

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--cream-50)' }}>
                <div style={{ textAlign: 'center' }}>
                    <i className="fas fa-circle-notch fa-spin fa-2x" style={{ color: 'var(--indigo-900)', marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontWeight: 600, color: 'var(--indigo-900)' }}>Loading Digital ID Card...</p>
                </div>
            </div>
        );
    }

    return (
        <DashboardLayout
            title="Digital Student ID & Documents"
            subtitle="Official Samrat Vikramaditya University, Ujjain digital credential, valid for campus identity & examinations"
            navItems={navItems}
            activeKey="docs"
            headerActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Link
                        to="/chat"
                        id="docs-chat-btn"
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
                        <span>Chat Rooms</span>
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
            <div style={{ maxWidth: '850px', margin: '0 auto' }}>
                {/* ID Card Display Card */}
                <div
                    style={{
                        background: '#ffffff',
                        borderRadius: '6px',
                        border: '1px solid var(--line)',
                        padding: '32px',
                        marginBottom: '28px',
                        boxShadow: 'none'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--line)', paddingBottom: '16px', marginBottom: '24px' }}>
                        <div>
                            <h2 style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 800, color: 'var(--indigo-900)' }}>
                                Official Digital ID Card
                            </h2>
                            <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)' }}>
                                Verified institutional credential issued by School of Engineering &amp; Technology, Samrat Vikramaditya University, Ujjain.
                            </p>
                        </div>
                        <span style={{ background: 'var(--ok-100)', color: 'var(--ok-700)', border: '1px solid var(--ok-100)', padding: '4px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <i className="fas fa-check-circle" /> Digitally Verified
                        </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 20px 0' }}>
                        <IdCard student={profile} />
                    </div>
                </div>

                {/* Additional Documents Section */}
                <div
                    style={{
                        background: '#ffffff',
                        borderRadius: '6px',
                        border: '1px solid var(--line)',
                        padding: '24px',
                        boxShadow: 'none'
                    }}
                >
                    <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 700, color: 'var(--indigo-900)' }}>
                        Academic Documents &amp; Certificates
                    </h3>
                    <div style={{ background: 'var(--cream-50)', border: '1px dashed var(--line-strong)', borderRadius: '6px', padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <i className="fas fa-folder-open fa-2x" style={{ color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }} />
                        <p style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 600 }}>No additional documents pending</p>
                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>Semester grade cards and provisional degrees will appear here once published by the examination branch.</p>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
