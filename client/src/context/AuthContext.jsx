import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from '../i18n/LanguageContext';

const AuthContext = createContext();

const TOKEN_KEY = 'roadguard_auth_token';

/**
 * Robust JSON request helper that prevents raw HTML parse errors
 */
async function safeRequestJson(url, options = {}) {
  let res;
  try {
    res = await fetch(url, options);
  } catch (err) {
    throw new Error('Unable to reach Road Guard AI server. Please verify backend is running on port 5000.');
  }

  const contentType = res.headers.get('content-type') || '';
  let data;

  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch (parseErr) {
      throw new Error('Server returned malformed JSON response.');
    }
  } else {
    const rawText = await res.text();
    // Check if it's an error message or HTML document
    const cleanSnippet = rawText.replace(/<[^>]*>?/gm, '').trim();
    throw new Error(
      cleanSnippet && cleanSnippet.length < 150
        ? cleanSnippet
        : `Server communication error (${res.status} ${res.statusText}). Please check backend service.`
    );
  }

  if (!res.ok || data.success === false) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }

  return data;
}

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
        const data = await safeRequestJson('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${storedToken}`
          }
        });

        if (data && data.success && data.user) {
          setUser(data.user);
          if (data.user.preferredLanguage) {
            setLanguage(data.user.preferredLanguage);
          }
        } else {
          updateSession(null, null);
        }
      } catch (err) {
        console.warn('Session restore note:', err.message);
        updateSession(null, null);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, [setLanguage]);

  // Citizen Login
  const loginCitizen = async (identifier, password) => {
    const data = await safeRequestJson('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });

    updateSession(data.token, data.user);
    return data.user;
  };

  // Municipal Officer Login
  const loginOfficer = async (identifier, password) => {
    const data = await safeRequestJson('/api/auth/officer-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });

    updateSession(data.token, data.user);
    return data.user;
  };

  // Administrator Login
  const loginAdmin = async (identifier, password) => {
    const data = await safeRequestJson('/api/auth/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });

    updateSession(data.token, data.user);
    return data.user;
  };

  // Citizen Registration
  const registerCitizen = async (formPayload) => {
    const data = await safeRequestJson('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formPayload)
    });

    updateSession(data.token, data.user);
    return data.user;
  };

  // Logout
  const logout = async () => {
    try {
      if (token) {
        await safeRequestJson('/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch (e) {
      console.warn('Logout notification note:', e.message);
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
