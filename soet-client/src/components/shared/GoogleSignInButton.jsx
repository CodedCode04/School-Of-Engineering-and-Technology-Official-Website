import React, { useEffect, useRef } from 'react';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const googleStateKey = '__soetGoogleIdentityState';

const getGoogleState = () => {
    window[googleStateKey] ??= { clientId: null, onCredential: null };
    return window[googleStateKey];
};

export default function GoogleSignInButton({ onCredential, text = 'continue_with', onError }) {
    const buttonRef = useRef(null);
    const onCredentialRef = useRef(onCredential);
    const onErrorRef = useRef(onError);
    onCredentialRef.current = onCredential;
    onErrorRef.current = onError;

    useEffect(() => {
        if (!clientId || !buttonRef.current) return undefined;

        let cancelled = false;
        const button = buttonRef.current;
        const googleState = getGoogleState();
        const credentialHandler = credential => onCredentialRef.current(credential || '');
        googleState.onCredential = credentialHandler;
        const renderButton = () => {
            if (cancelled || !window.google?.accounts?.id) return;

            if (googleState.clientId !== clientId) {
                window.google.accounts.id.initialize({
                    client_id: clientId,
                    callback: ({ credential }) => getGoogleState().onCredential?.(credential || '')
                });
                googleState.clientId = clientId;
            }
            window.google.accounts.id.renderButton(button, {
                theme: 'outline',
                size: 'large',
                text,
                shape: 'rectangular',
                width: Math.min(button.clientWidth, 400)
            });
        };

        let script = document.getElementById('google-identity-services');
        if (window.google?.accounts?.id) {
            renderButton();
        } else {
            if (!script) {
                script = document.createElement('script');
                script.id = 'google-identity-services';
                script.src = 'https://accounts.google.com/gsi/client';
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
            }
            script.addEventListener('load', renderButton, { once: true });
            script.addEventListener('error', () => {
                if (!cancelled) onErrorRef.current?.();
            }, { once: true });
        }

        return () => {
            cancelled = true;
            if (googleState.onCredential === credentialHandler) googleState.onCredential = null;
            button.replaceChildren();
        };
    }, [text]);

    if (!clientId) return null;

    return <div className="soet-student-google-button" ref={buttonRef} />;
}
