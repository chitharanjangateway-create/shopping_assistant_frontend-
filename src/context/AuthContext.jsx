import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('smartshop_token') || '');
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('smartshop_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('smartshop_token')));
  const [compareIds, setCompareIds] = useState(() => {
    try {
      const raw = localStorage.getItem('smartshop_compare');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [externalCompareList, setExternalCompareList] = useState(() => {
    try {
      const raw = localStorage.getItem('smartshop_external_compare');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const persistSession = (newToken, newUser, newPrefs = null) => {
    setToken(newToken);
    setUser(newUser);
    if (newPrefs) setPreferences(newPrefs);
    localStorage.setItem('smartshop_token', newToken);
    localStorage.setItem('smartshop_user', JSON.stringify(newUser));
  };

  const clearSession = useCallback(() => {
    setToken('');
    setUser(null);
    setPreferences(null);
    localStorage.removeItem('smartshop_token');
    localStorage.removeItem('smartshop_user');
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem('smartshop_token')) {
      setLoading(false);
      return null;
    }
    try {
      const res = await authService.getProfile();
      const profileUser = res.data?.user;
      const profilePrefs = res.data?.preferences;
      if (profileUser) {
        setUser(profileUser);
        setPreferences(profilePrefs || null);
        localStorage.setItem('smartshop_user', JSON.stringify(profileUser));
      }
      return res.data;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    const { token: jwt, user: loggedUser, preferences: prefs } = res.data;
    persistSession(jwt, loggedUser, prefs);
    return res;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    const { token: jwt, user: createdUser, preferences: prefs } = res.data;
    persistSession(jwt, createdUser, prefs);
    return res;
  };

  const logout = () => {
    clearSession();
    toast.info('You have been logged out.');
  };

  const toggleCompareProduct = (productId) => {
    setCompareIds((prev) => {
      let next;
      if (prev.includes(productId)) {
        next = prev.filter((id) => id !== productId);
        toast.info('Removed from comparison list.');
      } else {
        if (prev.length + externalCompareList.length >= 4) {
          toast.warning('You can compare up to 4 products at a time.');
          return prev;
        }
        next = [...prev, productId];
        toast.success('Added to comparison list.');
      }
      localStorage.setItem('smartshop_compare', JSON.stringify(next));
      return next;
    });
  };

  const addExternalCompareProduct = (extProduct) => {
    setExternalCompareList((prev) => {
      const exists = prev.some((p) => p._id === extProduct._id);
      if (exists) {
        const updated = prev.map((p) => (p._id === extProduct._id ? extProduct : p));
        localStorage.setItem('smartshop_external_compare', JSON.stringify(updated));
        toast.info('Updated external product in comparison.');
        return updated;
      }
      if (compareIds.length + prev.length >= 4) {
        toast.warning('You can compare up to 4 products at a time.');
        return prev;
      }
      const next = [...prev, extProduct];
      localStorage.setItem('smartshop_external_compare', JSON.stringify(next));
      toast.success(`Added ${extProduct.platform} product to comparison.`);
      return next;
    });
  };

  const removeExternalCompareProduct = (extId) => {
    setExternalCompareList((prev) => {
      const next = prev.filter((p) => p._id !== extId);
      localStorage.setItem('smartshop_external_compare', JSON.stringify(next));
      return next;
    });
    toast.info('Removed external product from comparison.');
  };

  const clearCompare = () => {
    setCompareIds([]);
    setExternalCompareList([]);
    localStorage.removeItem('smartshop_compare');
    localStorage.removeItem('smartshop_external_compare');
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        preferences,
        setPreferences,
        setUser,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshProfile,
        compareIds,
        externalCompareList,
        totalCompareCount: compareIds.length + externalCompareList.length,
        toggleCompareProduct,
        addExternalCompareProduct,
        removeExternalCompareProduct,
        clearCompare,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

export default AuthContext;
