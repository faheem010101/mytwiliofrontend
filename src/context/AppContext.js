import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [activeView, setActiveView] = useState('dialer');
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState({ calls: 0, messages: 0, voicemails: 0 });

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateUnreadCount = useCallback((key, countOrUpdater) => {
    setUnreadCounts((prev) => ({
      ...prev,
      [key]: typeof countOrUpdater === 'function'
        ? countOrUpdater(prev[key] || 0)
        : countOrUpdater,
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        activeView,
        setActiveView,
        showUserProfile,
        setShowUserProfile,
        toasts,
        addToast,
        removeToast,
        unreadCounts,
        updateUnreadCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
