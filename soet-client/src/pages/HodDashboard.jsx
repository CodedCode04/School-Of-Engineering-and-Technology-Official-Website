import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import DashboardLayout from '../components/shared/DashboardLayout';
import { Welcome, Facts, TaskList } from '../components/shared/PortalHome';
import Card from '../components/shared/Card';
import StudentVerificationList from '../components/StudentVerificationList';

export default function HodDashboard() {
    const { user, api } = useAuth();
    const { socket } = useNotifications();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // Support tab in URL query (e.g. ?tab=verification)
    const initialTab = searchParams.get('tab') === 'verification' ? 'student-verification' : 'overview';
    const [activeTab, setActiveTab] = useState(initialTab);

    // Dynamic stats
    const [stats, setStats] = useState({
        pendingCount: 0,
        verifiedCount: 0,
        announcementsCount: 0,
        channelsCount: 0,
        loading: true
    });

    const [recentPending, setRecentPending] = useState([]);

    useEffect(() => {
        const tabParam = searchParams.get('tab');
        if (tabParam === 'verification') {
            setActiveTab('student-verification');
        } else if (!tabParam) {
            setActiveTab('overview');
        }
    }, [searchParams]);

    // Fetch dashboard overview metrics
    useEffect(() => {
        const loadDashboardStats = async () => {
            try {
                const [pendingRes, verifiedRes, announcementsRes, roomsRes] = await Promise.allSettled([
                    api.get('/staff/students/pending'),
                    api.get('/staff/students/verified'),
                    api.get('/announcements?all=true'),
                    api.get('/chat/rooms')
                ]);

                const pendingData = pendingRes.status === 'fulfilled' ? (pendingRes.value.data || []) : [];
                const verifiedData = verifiedRes.status === 'fulfilled' ? (verifiedRes.value.data || []) : [];
                const announcementsData = announcementsRes.status === 'fulfilled' ? (announcementsRes.value.data?.data || announcementsRes.value.data || []) : [];
                const roomsData = roomsRes.status === 'fulfilled' ? (roomsRes.value.data || []) : [];

                setStats({
                    pendingCount: pendingData.length,
                    verifiedCount: verifiedData.length,
                    announcementsCount: announcementsData.length,
                    channelsCount: roomsData.length,
                    loading: false
                });

                setRecentPending(pendingData.slice(0, 5));
            } catch (err) {
                console.error('Failed to load HOD stats', err);
                setStats(prev => ({ ...prev, loading: false }));
            }
        };

        loadDashboardStats();
    }, [api]);

    useEffect(() => {
        if (!socket) return;

        const refreshPendingStats = async () => {
            try {
                const res = await api.get('/staff/students/pending');
                const pendingData = res.data || [];
                setStats(prev => ({ ...prev, pendingCount: pendingData.length }));
                setRecentPending(pendingData.slice(0, 5));
            } catch (error) {
                console.error('Failed to refresh HOD pending students', error);
            }
        };

        socket.on('student_verification_submitted', refreshPendingStats);
        return () => socket.off('student_verification_submitted', refreshPendingStats);
    }, [api, socket]);

    const handleTabChange = (tabKey) => {
        setActiveTab(tabKey);
        if (tabKey === 'student-verification') {
            setSearchParams({ tab: 'verification' });
        } else {
            setSearchParams({});
        }
    };

    // Build sidebar nav items
    const navItems = [
        {
            key: 'overview',
            label: 'Overview',
            icon: 'fas fa-home',
            onClick: () => handleTabChange('overview')
        },
        {
            key: 'student-verification',
            label: 'Verify students',
            icon: 'fas fa-user-check',
            badge: stats.pendingCount > 0 ? stats.pendingCount : undefined,
            onClick: () => handleTabChange('student-verification')
        },
        {
            key: 'announcements',
            label: 'Announcements',
            icon: 'fas fa-bullhorn',
            navigate: '/manage-announcements'
        },
        {
            key: 'syllabus',
            label: 'Syllabus',
            icon: 'fas fa-book',
            navigate: '/manage-syllabus'
        },
        {
            key: 'alumni-directory',
            label: 'Alumni directory',
            icon: 'fas fa-user-graduate',
            navigate: '/alumni-directory'
        },
        {
            key: 'job-referrals',
            label: 'Jobs and internships',
            icon: 'fas fa-briefcase',
            navigate: '/job-referrals'
        },
        {
            key: 'chat',
            label: 'Chat',
            icon: 'fas fa-comments',
            badge: 'Live',
            navigate: '/chat'
        },
        {
            key: 'send-notification',
            label: 'Send a notice',
            icon: 'fas fa-paper-plane',
            navigate: '/notifications/send'
        },
        {
            key: 'notifications',
            label: 'Notifications',
            icon: 'fas fa-bell',
            navigate: '/notifications'
        }
    ];

    const tasks = [
        { to: '/hod-dashboard?tab=verification', icon: 'fas fa-user-check', title: 'Verify students', text: 'Check documents and approve profiles', badge: stats.pendingCount > 0 ? `${stats.pendingCount} waiting` : null },
        { to: '/manage-announcements', icon: 'fas fa-bullhorn', title: 'Announcements', text: 'Write, publish and pin department notices' },
        { to: '/manage-syllabus', icon: 'fas fa-book', title: 'Syllabus', text: 'Update subjects, codes and syllabus files' },
        { to: '/notifications/send', icon: 'fas fa-paper-plane', title: 'Send an alert', text: 'Notify students or faculty directly' },
        { to: '/chat', icon: 'fas fa-comments', title: 'Chat rooms', text: 'Talk to faculty, students and alumni' },
        { to: '/alumni-directory', icon: 'fas fa-user-graduate', title: 'Alumni directory', text: 'Find graduates by company or field' },
        { to: '/job-referrals', icon: 'fas fa-briefcase', title: 'Job referrals', text: 'Openings shared with your students' },
        { to: '/notifications', icon: 'fas fa-bell', title: 'Notifications', text: 'Alerts sent to you' },
    ];
    const count = (n) => (stats.loading ? '…' : n);
    const branchName = user?.branch?.name || 'School of Engineering & Technology';

    return (
        <DashboardLayout title="Department dashboard" navItems={navItems} activeKey={activeTab}>
            {activeTab === 'overview' && (
                <>
                    <Welcome name={user?.name || 'Head of department'}>{branchName}</Welcome>
                    {stats.pendingCount > 0 && (
                        <div className="soet-notice">
                            <p>
                                <strong>{stats.pendingCount} {stats.pendingCount === 1 ? 'student is' : 'students are'} waiting for approval</strong>
                                They can’t use their ID card or branch chat until you verify them.
                            </p>
                            <button type="button" className="soet-btn soet-btn-primary" onClick={() => handleTabChange('student-verification')}>Verify students</button>
                        </div>
                    )}
                    <Facts
                        counts
                        items={[
                            ['Waiting for approval', count(stats.pendingCount)],
                            ['Verified students', count(stats.verifiedCount)],
                            ['Announcements', count(stats.announcementsCount)],
                            ['Chat rooms', count(stats.channelsCount)],
                        ]}
                    />
                    <TaskList items={tasks} />
                </>
            )}

            {/* VERIFICATION TAB */}
            {activeTab === 'student-verification' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '12px'
                    }}>
                        <div>
                            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--indigo-900)', margin: '0 0 4px 0' }}>
                                Verify students
                            </h2>
                            <p style={{ margin: 0, fontSize: '15px', color: 'var(--text-muted)' }}>
                                Check each student’s details and documents, then approve or reject the profile.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleTabChange('overview')}
                            className="soet-btn soet-btn-secondary soet-btn-sm"
                        >
                            <i className="fas fa-arrow-left"></i>
                            <span>Back to overview</span>
                        </button>
                    </div>

                    <Card padding="default">
                        <StudentVerificationList />
                    </Card>
                </div>
            )}
        </DashboardLayout>
    );
}
