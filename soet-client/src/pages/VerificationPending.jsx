import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, Button } from '../components/shared';

export default function VerificationPending() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'Your profile is being checked - SoET Ujjain';
    }, []);

    return (
        <AuthLayout title="Your profile is being checked" subtitle="Your HOD is reviewing the details you sent. The dashboard opens once they verify your profile.">
            <div className="soet-auth-state">
                <Button variant="secondary" onClick={() => navigate('/student/profile-completion')}>View my profile</Button>
                <Button variant="primary" onClick={logout}>Log out</Button>
            </div>
        </AuthLayout>
    );
}
