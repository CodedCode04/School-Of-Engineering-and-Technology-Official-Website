import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Create the axios instance ONCE, outside the component — never re-created on re-renders.
// withCredentials ensures the httpOnly cookie (accessToken) is sent automatically.
const apiInstance = axios.create({
    baseURL: !import.meta.env.DEV && import.meta.env.VITE_API_BASE_URL
        ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api`
        : '/api',
    withCredentials: true
});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    // Token lives ONLY in memory (React state) — NOT in localStorage.
    // The httpOnly cookie is the real persistence mechanism; this is just for
    // attaching the Bearer header to requests during the current session.
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Track whether interceptors have been attached (only attach once).
    const interceptorsAttached = useRef(false);

    useEffect(() => {
        if (interceptorsAttached.current) return;
        interceptorsAttached.current = true;

        // Request interceptor: attach Bearer token from in-memory state.
        const reqId = apiInstance.interceptors.request.use(config => {
            // Access the live token via closure — always reads latest value.
            const currentToken = tokenRef.current;
            if (currentToken) {
                config.headers.Authorization = `Bearer ${currentToken}`;
            }
            return config;
        });

        // Response interceptor: clear auth state on 401.
        const resId = apiInstance.interceptors.response.use(
            response => response,
            error => {
                if (error.response?.status === 401) {
                    setToken(null);
                    setUser(null);
                }
                return Promise.reject(error);
            }
        );

        // Cleanup interceptors if provider ever unmounts.
        return () => {
            apiInstance.interceptors.request.eject(reqId);
            apiInstance.interceptors.response.eject(resId);
        };
    }, []);

    // Keep a ref in sync with token state so the request interceptor always
    // reads the latest value without needing to re-attach the interceptor.
    const tokenRef = useRef(token);
    useEffect(() => {
        tokenRef.current = token;
    }, [token]);

    // On app boot: call /auth/me using the httpOnly cookie (withCredentials).
    // If the cookie is valid the server returns the user; otherwise returns 401
    // which the response interceptor handles gracefully.
    useEffect(() => {
        const loadUser = async () => {
            try {
                const res = await apiInstance.get('/auth/me');
                setUser(res.data.user);
                // The backend re-issued a short-lived access token in the response body.
                // We keep it in memory only.
                if (res.data.token) {
                    setToken(res.data.token);
                }
            } catch {
                // 401 = no valid session — stay logged out silently.
            } finally {
                setLoading(false);
            }
        };
        loadUser();
    }, []);

    // A session ends after an hour without contact. Renew it while the portal is open.
    const isLoggedIn = Boolean(user);
    useEffect(() => {
        if (!isLoggedIn) return undefined;
        const renew = () => apiInstance.get('/auth/me')
            .then(res => setToken(res.data.token))
            .catch(() => {}); // a 401 is handled by the interceptor
        const timer = setInterval(renew, 20 * 60 * 1000);
        return () => clearInterval(timer);
    }, [isLoggedIn]);

    // portal is the login tab in use; the server refuses accounts of another tab.
    const login = async (email, password, portal) => {
        const res = await apiInstance.post('/auth/login', { email, password, portal });
        // Token stored in memory only — NOT localStorage.
        setToken(res.data.token);
        setUser(res.data.user);
        return res.data.user;
    };

    const googleLogin = async (credential, portal) => {
        const res = await apiInstance.post('/auth/google', { credential, portal });
        if (res.data.user) {
            setToken(res.data.token);
            setUser(res.data.user);
        } else if (res.data.requiresRegistration) {
            setToken(null);
            setUser(null);
        }
        return res.data;
    };

    // Ends every other session, so the server answers with a new token.
    const changePassword = async (values) => {
        const res = await apiInstance.post('/auth/password', values);
        setToken(res.data.token);
        setUser(res.data.user);
    };

    const resendConfirmation = async (email, password) => {
        const res = await apiInstance.post('/auth/resend-confirmation', { email, password });
        return res.data;
    };

    const registerGoogleUser = async (userData) => {
        const res = await apiInstance.post('/auth/google/register', userData);
        return res.data;
    };

    const register = async (userData) => {
        const res = await apiInstance.post('/auth/register', userData);
        return res.data;
    };

    const logout = async () => {
        try {
            await apiInstance.post('/auth/logout');
        } catch {
            // Proceed with local logout even if server call fails.
        }
        setToken(null);
        setUser(null);
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, googleLogin, registerGoogleUser, changePassword, resendConfirmation, logout, register, api: apiInstance }}>
            {children}
        </AuthContext.Provider>
    );
};
