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

        // Response interceptor: automatically refresh expired access token (1h) using refresh token (7d)
        const resId = apiInstance.interceptors.response.use(
            response => response,
            async error => {
                const originalRequest = error.config;
                if (
                    error.response?.status === 401 &&
                    originalRequest &&
                    !originalRequest._retry &&
                    !originalRequest.url?.includes('/auth/login') &&
                    !originalRequest.url?.includes('/auth/refresh')
                ) {
                    originalRequest._retry = true;
                    try {
                        const refreshRes = await apiInstance.post('/auth/refresh');
                        const refreshedToken = refreshRes.data?.token;
                        if (refreshedToken) {
                            tokenRef.current = refreshedToken;
                            setToken(refreshedToken);
                            try {
                                localStorage.setItem('soet_token', refreshedToken);
                                if (refreshRes.data?.user) {
                                    setUser(refreshRes.data.user);
                                    localStorage.setItem('soet_user', JSON.stringify(refreshRes.data.user));
                                }
                            } catch {}
                            originalRequest.headers.Authorization = `Bearer ${refreshedToken}`;
                            return apiInstance(originalRequest);
                        }
                    } catch (refreshErr) {
                        try {
                            localStorage.removeItem('soet_token');
                            localStorage.removeItem('soet_user');
                        } catch {}
                        setToken(null);
                        setUser(null);
                        return Promise.reject(refreshErr);
                    }
                }

                // If error is 401 and refresh also failed or wasn't applicable
                if (
                    error.response?.status === 401 &&
                    (!originalRequest || originalRequest._retry || originalRequest.url?.includes('/auth/refresh'))
                ) {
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

    // On app boot: validate user and transparently refresh access token if needed.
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
                // If /auth/me returns 401 (e.g. 1h access token expired), try /auth/refresh with 7d refresh cookie
                if (err.response?.status === 401) {
                    try {
                        const refreshRes = await apiInstance.post('/auth/refresh');
                        if (refreshRes.data?.user && refreshRes.data?.token) {
                            setUser(refreshRes.data.user);
                            setToken(refreshRes.data.token);
                            try {
                                localStorage.setItem('soet_token', refreshRes.data.token);
                                localStorage.setItem('soet_user', JSON.stringify(refreshRes.data.user));
                            } catch {}
                            return;
                        }
                    } catch (_) {
                        // Refresh token expired or invalid
                    }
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
