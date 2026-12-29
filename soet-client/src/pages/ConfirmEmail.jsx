import React, { useEffect, useState } from 'react';
import { publicApi } from '../services/api';
import { Alert, AuthLayout, Button } from '../components/shared';
import { apiErrorMessage } from '../utils/apiError';

/**
 * Opened from the confirmation email; the token is after the # in the address.
 * It takes a click, because mail scanners open links by themselves.
 */
export default function ConfirmEmail() {
    const [token] = useState(() => window.location.hash.slice(1));
    const [state, setState] = useState('ready');
    const [error, setError] = useState('');

    useEffect(() => {
        document.title = 'Confirm your email - SoET Ujjain';
    }, []);

    const confirm = async () => {
        setState('sending');
        setError('');
        try {
            await publicApi.post('/auth/confirm-email', { token });
            setState('done');
        } catch (err) {
            setError(apiErrorMessage(err, 'Your email could not be confirmed. Try again.'));
            setState('ready');
        }
    };

    if (state === 'done') {
        return (
            <AuthLayout title="Email confirmed" subtitle="Your registration is now with the school. You can use the portal once it is approved.">
                <div className="soet-auth-state"><Button to="/login" variant="primary">Log in</Button></div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title="Confirm your email"
            subtitle="Continue only if you registered on the SoET portal yourself. If you did not, close this page."
        >
            {error && <div style={{ marginBottom: '16px' }}><Alert variant="error">{error}</Alert></div>}
            <div className="soet-auth-state">
                {token
                    ? <Button variant="primary" onClick={confirm} loading={state === 'sending'}>Yes, confirm my email</Button>
                    : <Alert variant="error">This link is not complete. Open it again from the email.</Alert>}
            </div>
        </AuthLayout>
    );
}
