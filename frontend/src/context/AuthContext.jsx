import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getCurrentUser, updateProfile as updateProfileApi, uploadProfilePhoto as uploadPhotoApi } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('tripmate_token') || null);
  const [loading, setLoading] = useState(true);

  // Synchronize authenticated user state on load
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('tripmate_token');
      if (storedToken) {
        try {
          const res = await getCurrentUser();
          if (res && res.user) {
            setUser(res.user);
            setToken(storedToken);
          } else {
            logout();
          }
        } catch (err) {
          // Token expired or invalid
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    if (data && data.token) {
      localStorage.setItem('tripmate_token', data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  const register = async (userData) => {
    const data = await registerUser(userData);
    if (data && data.token) {
      localStorage.setItem('tripmate_token', data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  const updateProfile = async (profileData) => {
    const data = await updateProfileApi(profileData);
    if (data && data.user) {
      setUser(data.user);
    }
    return data;
  };

  const uploadPhoto = async (formData) => {
    const data = await uploadPhotoApi(formData);
    if (data && data.user) {
      setUser(data.user);
    }
    return data;
  };

  const refreshUser = async () => {
    try {
      const res = await getCurrentUser();
      if (res && res.user) {
        setUser(res.user);
      }
    } catch (err) {
      // ignore
    }
  };

  const logout = () => {
    localStorage.removeItem('tripmate_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        isAuthenticated: !!token && !!user,
        loading,
        login,
        register,
        updateProfile,
        uploadPhoto,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
