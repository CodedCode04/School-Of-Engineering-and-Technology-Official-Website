import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/shared/DashboardLayout';
import { Welcome, Facts, TaskList } from '../components/shared/PortalHome';
import { getRoleNavItems } from '../utils/dashboardNav';
import { resolveAssetUrl } from '../utils/assetUrl';

const TASKS = [
    { to: '/student/portfolio', icon: 'fas fa-award', title: 'Grades and portfolio', text: 'Record your SGPA, certificates, skills and achievements' },
    { to: '/syllabus', icon: 'fas fa-book-open', title: 'Syllabus', text: 'Exam schemes and course outlines for your branch' },
    { to: '/job-referrals', icon: 'fas fa-briefcase', title: 'Jobs and referrals', text: 'Internships and openings shared by alumni and the placement cell' },
    { to: '/alumni-directory', icon: 'fas fa-user-graduate', title: 'Alumni directory', text: 'Find graduates by company or field' },
    { to: '/mentorship-requests', icon: 'fas fa-hands-helping', title: 'Mentorship', text: 'Follow the requests you have sent to alumni' },
    { to: '/chat', icon: 'fas fa-comments', title: 'Chat rooms', text: 'Talk to your batch, faculty and alumni' },
];

export default function StudentDashboard() {
    const { api, user } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const navItems = getRoleNavItems('student', 'overview');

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
                if (err.response && err.response.status === 404) {
                    navigate('/student/profile-completion');
                } else {
                    console.error("Failed to load profile", err);
                    setLoading(false);
                }
            });
    }, [api, navigate]);

    if (loading) {
        return <div className="soet-page-loading" role="status">Loading your dashboard</div>;
    }

    const branchName = profile?.branch?.name || (typeof profile?.branch === 'string' ? profile.branch : 'Not set');

    return (
        <DashboardLayout title="Student dashboard" navItems={navItems} activeKey="overview">
            <Welcome
                name={profile?.name || user?.name || 'Student'}
                photo={profile?.photo ? resolveAssetUrl(profile.photo) : null}
                actions={<Link to="/student/docs" className="soet-btn soet-btn-ghost-light">Open ID card</Link>}
            >
                {branchName}{profile?.semester ? `, semester ${profile.semester}` : ''}
            </Welcome>
            <Facts
                items={[
                    ['Enrolment number', profile?.enrollmentNo || 'Not set'],
                    ['Roll number', profile?.rollNo || 'Not set'],
                    ['Batch', profile?.sessionBatch || 'Not set'],
                    ['Profile', 'Verified'],
                ]}
            />
            <TaskList items={TASKS} />
        </DashboardLayout>
    );
}
