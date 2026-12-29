import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Field, GoogleSignInButton, Input } from '../components/shared';
import DashboardLayout from '../components/shared/DashboardLayout';
import { getRoleDashboardRoute, getRoleNavItems } from '../utils/dashboardNav';
import { apiErrorMessage } from '../utils/apiError';

/** Change the password. People who log in with Google confirm with Google instead of the old password. */
export default function AccountPassword() {
    const { user, changePassword } = useAuth();
    const navigate = useNavigate();
    const useGoogle = user.passwordSet === false;
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [repeated, setRepeated] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const save = async (proof) => {
        if (newPassword.length < 8) return setError('The new password needs at least 8 characters.');
        if (newPassword !== repeated) return setError('The two new passwords are not the same.');

        setError('');
        setSaving(true);
        try {
            await changePassword({ ...proof, newPassword });
            toast.success('Password saved. Other devices have been logged out.');
            navigate(getRoleDashboardRoute(user.role));
        } catch (err) {
            setError(apiErrorMessage(err, 'The password could not be saved.'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout title="Password" navItems={getRoleNavItems(user.role, 'password')} activeKey="password">
            <form
                onSubmit={(e) => { e.preventDefault(); if (!useGoogle) save({ currentPassword }); }}
                style={{ maxWidth: '460px', display: 'flex', flexDirection: 'column', gap: '20px', background: '#fff', padding: '24px', border: '1px solid var(--line)', borderRadius: '6px' }}
            >
                {user.mustChangePassword && <Alert variant="info">You are using a temporary password. Choose your own now.</Alert>}
                {error && <Alert variant="error">{error}</Alert>}
                {!useGoogle && (
                    <Field id="current-password" label="Current password" required>
                        <Input type="password" autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                    </Field>
                )}
                <Field id="new-password" label="New password" helper="At least 8 characters" required>
                    <Input type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                </Field>
                <Field id="repeat-password" label="New password again" required>
                    <Input type="password" autoComplete="new-password" value={repeated} onChange={e => setRepeated(e.target.value)} />
                </Field>
                {useGoogle ? (
                    <div>
                        <p style={{ marginTop: 0 }}>Confirm with Google to save the new password:</p>
                        <GoogleSignInButton onCredential={(credential) => save({ credential })} onError={() => setError('Google sign-in didn’t load. Try again later.')} />
                    </div>
                ) : (
                    <Button type="submit" variant="primary" loading={saving}>Save password</Button>
                )}
            </form>
        </DashboardLayout>
    );
}
