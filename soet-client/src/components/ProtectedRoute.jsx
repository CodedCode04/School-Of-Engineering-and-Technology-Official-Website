import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className="soet-page-loading" role="status">Loading</div>;
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    if (user.status !== 'approved' && user.role !== 'admin') {
        // Allow pending students to complete profile, view verification status, or reach student dashboard router
        if (user.role === 'student' && (
            location.pathname === '/student/profile-completion' ||
            location.pathname === '/student/verification-pending' ||
            location.pathname === '/student-dashboard'
        )) {
            return children;
        }

        // Allow pending alumni to access alumni portal which contains its own Verification Pending state
        if (user.role === 'alumni' && (
            location.pathname.startsWith('/alumni') ||
            location.pathname === '/alumni-dashboard'
        )) {
            return children;
        }

        return <Navigate to="/awaiting-approval" replace />;
    }

    return children;
}
