import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, Button } from '../components/shared';

const HOME = {
    admin: '/admin-dashboard',
    hod: '/hod-dashboard',
    teacher: '/teacher-dashboard',
    tpo: '/tpo-dashboard',
    student: '/student-dashboard',
    alumni: '/alumni'
};

/** The only waiting page, for every role. */
export default function AwaitingApproval() {
    const { user, logout } = useAuth();
    const { confirmEmail, emailSent } = useLocation().state || {};

    useEffect(() => {
        document.title = 'Waiting for approval - SoET Ujjain';
    }, []);

    if (confirmEmail && !user) {
        return (
            <AuthLayout
                title="Confirm your email"
                subtitle={emailSent
                    ? `We sent a link to ${confirmEmail}. Open it within 24 hours; then the school checks your registration. Look in the spam folder too.`
                    : `Your registration is saved, but we could not send the email to ${confirmEmail} just now. Log in later to get the link.`}
            >
                <div className="soet-auth-state">
                    <Button to="/login" variant="primary">Go to log in</Button>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="Waiting for approval" subtitle="Your details have been sent. An administrator or your HOD has to approve them once, and then you can use the portal.">
            <div className="soet-auth-state">
                {user ? (
                    <>
                        {/* A full page load fetches the current approval status. */}
                        <Button variant="secondary" onClick={() => window.location.assign(HOME[user.role] || '/')}>Check again</Button>
                        <Button variant="primary" onClick={logout}>Log out</Button>
                    </>
                ) : (
                    <Button to="/login" variant="primary">Log in</Button>
                )}
            </div>
        </AuthLayout>
    );
}
