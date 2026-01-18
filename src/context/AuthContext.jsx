import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// Configure axios defaults - use environment variable or localhost for dev
axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('metalstock_token'));
    const [loading, setLoading] = useState(true);

    // Set auth header for all requests if token exists
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            localStorage.setItem('metalstock_token', token);
        } else {
            delete axios.defaults.headers.common['Authorization'];
            localStorage.removeItem('metalstock_token');
        }
    }, [token]);

    // Check if user is logged in (verify token)
    useEffect(() => {
        const loadUser = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const res = await axios.get('/api/auth/me');
                if (res.data.success) {
                    setUser(res.data.data.user);
                }
            } catch (error) {
                console.error("Auth check failed:", error);
                logout();
            } finally {
                setLoading(false);
            }
        };

        loadUser();
    }, [token]);

    const login = async (email, password) => {
        try {
            const res = await axios.post('/api/auth/login', { email, password });
            if (res.data.success) {
                const { token: newToken, user: newUser } = res.data.data;
                setToken(newToken);
                setUser(newUser);
                return { success: true };
            }
        } catch (error) {
            console.error("Login failed:", error);
            return {
                success: false,
                message: error.response?.data?.message || 'Erro ao iniciar sessão'
            };
        }
    };

    const register = async (userData) => {
        try {
            const res = await axios.post('/api/auth/register', userData);
            return { success: true, message: res.data.message };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Erro ao criar conta'
            };
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('metalstock_token');
    };

    return (
        <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, loading, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
