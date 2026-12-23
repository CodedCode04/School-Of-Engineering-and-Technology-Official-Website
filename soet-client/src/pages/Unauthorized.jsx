import React from 'react';
import PageBanner from '../components/PageBanner';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { getRoleDashboardRoute } from '../utils/dashboardNav';

export default function Unauthorized() {
    const { user } = useAuth();
    return (
        <>
            <PageBanner title="Your account can’t open this page" subtitle="It belongs to a different role. If you think you should have access, ask your department or write to admin@soet.ac.in." />
            <div className="so-section">
                <div className="so-wrap so-actions">
                    <Button to={user ? getRoleDashboardRoute(user.role) : '/login'}>{user ? 'Go to your dashboard' : 'Log in'}</Button>
                    <Button to="/" variant="secondary">Go to the home page</Button>
                </div>
            </div>
        </>
    );
}
