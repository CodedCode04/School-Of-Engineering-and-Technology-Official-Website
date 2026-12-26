/**
 * Centralized dashboard navigation helper for all SoET portal roles
 */
export const getRoleNavItems = (role, activeKey = '') => {
    const r = (role || '').toLowerCase();

    switch (r) {
        case 'hod':
            return [
                { key: 'overview', label: 'Overview', path: '/hod-dashboard', icon: 'fas fa-home' },
                { key: 'verify-students', label: 'Verify students', path: '/hod-dashboard?tab=verification', icon: 'fas fa-user-check' },
                { key: 'announcements', label: 'Announcements', path: '/manage-announcements', icon: 'fas fa-bullhorn' },
                { key: 'syllabus', label: 'Syllabus', path: '/manage-syllabus', icon: 'fas fa-book' },
                { key: 'alumni-directory', label: 'Alumni directory', path: '/alumni-directory', icon: 'fas fa-user-graduate' },
                { key: 'job-referrals', label: 'Jobs and internships', path: '/job-referrals', icon: 'fas fa-briefcase' },
                { key: 'chat', label: 'Chat', path: '/chat', icon: 'fas fa-comments', badge: 'Live' },
                { key: 'send-notification', label: 'Send a notice', path: '/notifications/send', icon: 'fas fa-paper-plane' },
                { key: 'notifications', label: 'Notifications', path: '/notifications', icon: 'fas fa-bell' },
            ];

        case 'admin':
            return [
                { key: 'users', label: 'Approvals', path: '/admin-dashboard', icon: 'fas fa-users-cog' },
                { key: 'student-verification', label: 'Student checks', path: '/admin-dashboard?tab=student-verification', icon: 'fas fa-user-graduate' },
                { key: 'alumni-directory', label: 'Alumni directory', path: '/alumni-directory', icon: 'fas fa-landmark' },
                { key: 'success-stories', label: 'Alumni stories', path: '/admin-dashboard?tab=success-stories', icon: 'fas fa-star' },
                { key: 'enquiries', label: 'Enquiries', path: '/admin-dashboard?tab=enquiries', icon: 'fas fa-inbox' },
                { key: 'announcements', label: 'Announcements', path: '/manage-announcements', icon: 'fas fa-bullhorn' },
                { key: 'syllabus', label: 'Syllabus', path: '/manage-syllabus', icon: 'fas fa-book' },
                { key: 'audit-logs', label: 'Activity log', path: '/audit-logs', icon: 'fas fa-clipboard-list' },
                { key: 'chat-moderation', label: 'Chat moderation', path: '/admin/chat-moderation', icon: 'fas fa-shield-alt' },
                { key: 'chat', label: 'Chat', path: '/chat', icon: 'fas fa-comments', badge: 'Live' },
                { key: 'send-notification', label: 'Send a notice', path: '/notifications/send', icon: 'fas fa-paper-plane' },
                { key: 'notifications', label: 'Notifications', path: '/notifications', icon: 'fas fa-bell' },
            ];

        case 'teacher':
            return [
                { key: 'overview', label: 'Overview', path: '/teacher-dashboard', icon: 'fas fa-home' },
                { key: 'syllabus', label: 'Branch syllabus', path: '/syllabus', icon: 'fas fa-book-open' },
                { key: 'chat', label: 'Chat', path: '/chat', icon: 'fas fa-comments', badge: 'Live' },
                { key: 'announcements', label: 'Announcements', path: '/announcements', icon: 'fas fa-bullhorn' },
                { key: 'notifications', label: 'Notifications', path: '/notifications', icon: 'fas fa-bell' },
            ];

        case 'student':
            return [
                { key: 'overview', label: 'Overview', path: '/student-dashboard', icon: 'fas fa-home' },
                { key: 'portfolio', label: 'Portfolio', path: '/student/portfolio', icon: 'fas fa-award' },
                { key: 'docs', label: 'ID card', path: '/student/docs', icon: 'fas fa-id-card' },
                { key: 'syllabus', label: 'Syllabus', path: '/syllabus', icon: 'fas fa-book-open' },
                { key: 'alumni-directory', label: 'Alumni directory', path: '/alumni-directory', icon: 'fas fa-user-graduate' },
                { key: 'job-referrals', label: 'Jobs and internships', path: '/job-referrals', icon: 'fas fa-briefcase' },
                { key: 'mentorship', label: 'Mentorship', path: '/mentorship-requests', icon: 'fas fa-hands-helping' },
                { key: 'chat', label: 'Chat', path: '/chat', icon: 'fas fa-comments', badge: 'Live' },
                { key: 'announcements', label: 'Announcements', path: '/announcements', icon: 'fas fa-bullhorn' },
                { key: 'notifications', label: 'Notifications', path: '/notifications', icon: 'fas fa-bell' },
            ];

        case 'tpo':
            return [
                { key: 'directory', label: 'Students', path: '/tpo-dashboard', icon: 'fas fa-user-graduate' },
                { key: 'alumni-directory', label: 'Alumni directory', path: '/alumni-directory', icon: 'fas fa-landmark' },
                { key: 'job-referrals', label: 'Jobs and internships', path: '/job-referrals', icon: 'fas fa-briefcase' },
                { key: 'announcements', label: 'Announcements', path: '/manage-announcements', icon: 'fas fa-bullhorn' },
                { key: 'chat', label: 'Chat', path: '/chat', icon: 'fas fa-comments', badge: 'Live' },
                { key: 'send-notification', label: 'Send a notice', path: '/notifications/send', icon: 'fas fa-paper-plane' },
                { key: 'notifications', label: 'Notifications', path: '/notifications', icon: 'fas fa-bell' },
            ];

        case 'alumni':
            return [
                { key: 'directory', label: 'Alumni directory', path: '/alumni', icon: 'fas fa-user-graduate' },
                { key: 'jobs', label: 'Jobs and internships', path: '/alumni/jobs', icon: 'fas fa-briefcase' },
                { key: 'mentorship', label: 'Mentorship', path: '/alumni/mentorship', icon: 'fas fa-hands-helping' },
                { key: 'stories', label: 'Alumni stories', path: '/alumni/stories', icon: 'fas fa-star' },
                { key: 'edit-profile', label: 'Edit profile', path: '/alumni/edit-profile', icon: 'fas fa-user-edit' },
                { key: 'chat', label: 'Chat', path: '/chat', icon: 'fas fa-comments', badge: 'Live' },
                { key: 'announcements', label: 'Announcements', path: '/announcements', icon: 'fas fa-bullhorn' },
                { key: 'notifications', label: 'Notifications', path: '/notifications', icon: 'fas fa-bell' },
            ];

        default:
            return [
                { key: 'home', label: 'Home', path: '/', icon: 'fas fa-home' },
                { key: 'chat', label: 'Chat', path: '/chat', icon: 'fas fa-comments' },
                { key: 'announcements', label: 'Announcements', path: '/announcements', icon: 'fas fa-bullhorn' },
            ];
    }
};

export const getRoleDashboardRoute = (role) => {
    switch ((role || '').toLowerCase()) {
        case 'admin': return '/admin-dashboard';
        case 'hod': return '/hod-dashboard';
        case 'teacher': return '/teacher-dashboard';
        case 'student': return '/student-dashboard';
        case 'tpo': return '/tpo-dashboard';
        case 'alumni': return '/alumni';
        default: return '/';
    }
};
