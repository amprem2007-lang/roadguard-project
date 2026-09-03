import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from '../i18n/LanguageContext';
import { getApiUrl } from '../services/apiConfig';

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
    throw new Error('Unable to reach Road Guard AI backend server. Please verify network connectivity.');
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
    const cleanSnippet = rawText.replace(/<[^>]*>?/gm, '').trim();
    throw new Error(
      cleanSnippet && cleanSnippet.length < 150
        ? cleanSnippet
        : `Server communication error (${res.status} ${res.statusText}).`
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
  const [isInitializingAuth, setIsInitializingAuth] = useState(true);

  // Single-run initialization guard ref to guarantee zero loop executions
  const hasInitializedRef = useRef(false);

  // Helper to persist or clear session token
  const updateSession = useCallback((newToken, newUser) => {
    if (newToken && newUser) {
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
  }, [setLanguage]);

  // Check and restore session on application startup ONCE
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    async function restoreSession() {
      let storedToken = null;
      try {
        storedToken = localStorage.getItem(TOKEN_KEY);
      } catch (e) {
        console.warn('localStorage read error:', e);
      }

      if (!storedToken) {
        setIsLoading(false);
        setIsInitializingAuth(false);
        return;
      }

      try {
        const verifyUrl = getApiUrl('/auth/me');
        const data = await safeRequestJson(verifyUrl, {
          headers: {
            'Authorization': `Bearer ${storedToken}`
          }
        });

        if (data && data.success && data.user) {
          setUser(data.user);
          setToken(storedToken);
          if (data.user.preferredLanguage) {
            setLanguage(data.user.preferredLanguage);
          }
        } else {
          // Token invalid: clear state without reloading
          updateSession(null, null);
        }
      } catch (err) {
        console.warn('Authentication check failed, proceeding as logged-out:', err.message);
        updateSession(null, null);
      } finally {
        setIsLoading(false);
        setIsInitializingAuth(false);
      }
    }

    restoreSession();
  }, [updateSession, setLanguage]);

  // Citizen Login
  const loginCitizen = async (identifier, password) => {
    const data = await safeRequestJson(getApiUrl('/auth/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });

    updateSession(data.token, data.user);
    return data.user;
  };

  // Municipal Officer Login
  const loginOfficer = async (identifier, password) => {
    const data = await safeRequestJson(getApiUrl('/auth/officer-login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });

    updateSession(data.token, data.user);
    return data.user;
  };

  // Administrator Login
  const loginAdmin = async (identifier, password) => {
    const data = await safeRequestJson(getApiUrl('/auth/admin-login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });

    updateSession(data.token, data.user);
    return data.user;
  };

  // Citizen Registration
  const registerCitizen = async (formPayload) => {
    const data = await safeRequestJson(getApiUrl('/auth/register'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formPayload)
    });

    updateSession(data.token, data.user);
    return data.user;
  };

  // Logout - Never triggers page reload
  const logout = async () => {
    try {
      if (token) {
        await safeRequestJson(getApiUrl('/auth/logout'), {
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
        isInitializingAuth,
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
