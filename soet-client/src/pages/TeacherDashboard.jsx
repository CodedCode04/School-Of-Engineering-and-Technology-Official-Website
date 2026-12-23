import React from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/shared/DashboardLayout';
import { Welcome, TaskList } from '../components/shared/PortalHome';
import { getRoleNavItems } from '../utils/dashboardNav';

const TASKS = [
    { to: '/syllabus', icon: 'fas fa-book-open', title: 'Branch syllabus', text: 'Subject codes, teaching schemes and syllabus PDFs' },
    { to: '/chat', icon: 'fas fa-comments', title: 'Chat rooms', text: 'Talk to students, other faculty and your HOD' },
    { to: '/announcements', icon: 'fas fa-bullhorn', title: 'Announcements', text: 'University circulars, exam timetables and events' },
    { to: '/notifications', icon: 'fas fa-bell', title: 'Notifications', text: 'Alerts sent to you' },
];

export default function TeacherDashboard() {
    const { user } = useAuth();
    const branchName = user?.branch?.name || (typeof user?.branch === 'string' ? user.branch : 'School of Engineering & Technology');

    return (
        <DashboardLayout title="Faculty dashboard" navItems={getRoleNavItems('teacher', 'overview')} activeKey="overview">
            <Welcome name={user?.name || 'Faculty member'}>{branchName}</Welcome>
            <TaskList items={TASKS} />
        </DashboardLayout>
    );
}
