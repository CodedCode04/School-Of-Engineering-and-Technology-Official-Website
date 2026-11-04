import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Create the axios instance ONCE, outside the component.
// withCredentials ensures the httpOnly cookie is sent automatically.
const apiInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL
        ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api`
        : '/api',
    withCredentials: true
});

export const AuthProvider = ({ children }) => {
    // Initialize token and user from localStorage so returning users stay logged in immediately.
    const [token, setToken] = useState(() => {
        try {
            return localStorage.getItem('soet_token') || null;
        } catch {
            return null;
        }
    });

    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('soet_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    const [loading, setLoading] = useState(true);

    // Track whether interceptors have been attached (only attach once).
    const interceptorsAttached = useRef(false);

    // Keep tokenRef in sync with token state so the request interceptor always reads the latest token.
    const tokenRef = useRef(token);
    useEffect(() => {
        tokenRef.current = token;
    }, [token]);

    useEffect(() => {
        if (interceptorsAttached.current) return;
        interceptorsAttached.current = true;

        // Request interceptor: attach Bearer token from in-memory state or localStorage fallback.
        const reqId = apiInstance.interceptors.request.use(config => {
            const currentToken = tokenRef.current || localStorage.getItem('soet_token');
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
                    try {
                        localStorage.removeItem('soet_token');
                        localStorage.removeItem('soet_user');
                    } catch {}
                    setToken(null);
                    setUser(null);
                }
                return Promise.reject(error);
            }
        );

        return () => {
            apiInstance.interceptors.request.eject(reqId);
            apiInstance.interceptors.response.eject(resId);
        };
    }, []);

    // On app boot: call /auth/me to validate and refresh user data.
    useEffect(() => {
        const loadUser = async () => {
            try {
                const storedToken = localStorage.getItem('soet_token');
                const headers = storedToken ? { Authorization: `Bearer ${storedToken}` } : {};
                const res = await apiInstance.get('/auth/me', { headers });

                if (res.data?.user) {
                    setUser(res.data.user);
                    try {
                        localStorage.setItem('soet_user', JSON.stringify(res.data.user));
                    } catch {}
                }

                if (res.data?.token) {
                    setToken(res.data.token);
                    try {
                        localStorage.setItem('soet_token', res.data.token);
                    } catch {}
                }
            } catch (err) {
                // If 401 or 403, invalid/expired session — clear out
                if (err.response?.status === 401 || err.response?.status === 403) {
                    try {
                        localStorage.removeItem('soet_token');
                        localStorage.removeItem('soet_user');
                    } catch {}
                    setToken(null);
                    setUser(null);
                }
            } finally {
                setLoading(false);
            }
        };

        loadUser();
    }, []);

    const login = async (email, password) => {
        const res = await apiInstance.post('/auth/login', { email, password });
        const newToken = res.data.token;
        const newUser = res.data.user;

        try {
            if (newToken) localStorage.setItem('soet_token', newToken);
            if (newUser) localStorage.setItem('soet_user', JSON.stringify(newUser));
        } catch {}

        setToken(newToken);
        setUser(newUser);
        return newUser;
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
        try {
            localStorage.removeItem('soet_token');
            localStorage.removeItem('soet_user');
        } catch {}
        setToken(null);
        setUser(null);
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout, register, api: apiInstance }}>
            {children}
        </AuthContext.Provider>
    );
};
