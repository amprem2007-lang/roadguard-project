import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from '../i18n/LanguageContext';

const AuthContext = createContext();

const TOKEN_KEY = 'roadguard_auth_token';

export function AuthProvider({ children }) {
  const { setLanguage } = useTranslation();
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || null;
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Helper to persist or clear session token
  const updateSession = (newToken, newUser) => {
    if (newToken) {
      setToken(newToken);
      setUser(newUser);
      try {
        localStorage.setItem(TOKEN_KEY, newToken);
      } catch (e) {
        console.error('Failed to write token to localStorage:', e);
      }

      // Automatically restore user's preferred language upon authentication
      if (newUser?.preferredLanguage) {
        setLanguage(newUser.preferredLanguage);
      }
    } else {
      setToken(null);
      setUser(null);
      try {
        localStorage.removeItem(TOKEN_KEY);
      } catch (e) {
        console.error('Failed to clear token from localStorage:', e);
      }
    }
  };

  // Check and restore session on page mount / refresh
  useEffect(() => {
    async function restoreSession() {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${storedToken}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            if (data.user.preferredLanguage) {
              setLanguage(data.user.preferredLanguage);
            }
          } else {
            updateSession(null, null);
          }
        } else {
          updateSession(null, null);
        }
      } catch (err) {
        console.error('Session restore error:', err);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, [setLanguage]);

  // Citizen Login
  const loginCitizen = async (identifier, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Citizen authentication failed.');
    }

    updateSession(data.token, data.user);
    return data.user;
  };

  // Municipal Officer Login
  const loginOfficer = async (identifier, password) => {
    const res = await fetch('/api/auth/officer-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Municipal officer authentication failed.');
    }

    updateSession(data.token, data.user);
    return data.user;
  };

  // Administrator Login
  const loginAdmin = async (identifier, password) => {
    const res = await fetch('/api/auth/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Administrator authentication failed.');
    }

    updateSession(data.token, data.user);
    return data.user;
  };

  // Citizen Registration
  const registerCitizen = async (formPayload) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formPayload)
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Registration failed.');
    }

    updateSession(data.token, data.user);
    return data.user;
  };

  // Logout
  const logout = async () => {
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch (e) {
      console.warn('Logout API notification warning:', e);
    } finally {
      updateSession(null, null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        role: user?.role || null,
        isAuthenticated: Boolean(user && token),
        isLoading,
        loginCitizen,
        loginOfficer,
        loginAdmin,
        registerCitizen,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
