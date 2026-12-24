import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, Button } from '../components/shared';

export default function AwaitingApproval() {
    const { logout } = useAuth();

    useEffect(() => {
        document.title = 'Waiting for approval - SoET Ujjain';
    }, []);

    return (
        <AuthLayout title="Waiting for approval" subtitle="You’re registered. An administrator or your HOD has to approve the account before you can use the portal, so check back later.">
            <div className="soet-auth-state">
                <Button variant="primary" onClick={logout}>Log out</Button>
            </div>
        </AuthLayout>
    );
}
