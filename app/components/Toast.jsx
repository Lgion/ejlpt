'use client';

import { createContext, useContext, useState, useCallback } from 'react';

// Toast Context
const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

// Toast Provider
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 5000) => {
    const id = Date.now() + Math.random();
    const toast = { id, message, type, duration };
    
    setToasts(prev => [...prev, toast]);

    // Auto remove toast after duration
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  // Convenience methods
  const showSuccess = useCallback((message, duration) => addToast(message, 'success', duration), [addToast]);
  const showError = useCallback((message, duration) => addToast(message, 'error', duration), [addToast]);
  const showWarning = useCallback((message, duration) => addToast(message, 'warning', duration), [addToast]);
  const showInfo = useCallback((message, duration) => addToast(message, 'info', duration), [addToast]);

  const value = {
    toasts,
    addToast,
    removeToast,
    clearAllToasts,
    showSuccess,
    showError,
    showWarning,
    showInfo
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
}

// Toast Container Component
function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toastContainer" role="region" aria-label="Notifications">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          {...toast}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}

// Individual Toast Component
function Toast({ id, message, type, onClose }) {
  const getIcon = () => {
    switch (type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return 'ℹ️';
    }
  };

  const getAriaLabel = () => {
    switch (type) {
      case 'success': return 'Notification de succès';
      case 'error': return 'Notification d\'erreur';
      case 'warning': return 'Notification d\'avertissement';
      case 'info': return 'Notification d\'information';
      default: return 'Notification';
    }
  };

  return (
    <div
      className={`toast toast--${type}`}
      role="alert"
      aria-label={getAriaLabel()}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
    >
      <div className="toast__content">
        <span className="toast__icon" aria-hidden="true">
          {getIcon()}
        </span>
        <span className="toast__message">
          {message}
        </span>
      </div>
      
      <button
        className="toast__closeButton"
        onClick={onClose}
        aria-label="Fermer la notification"
        type="button"
      >
        <span className="toast__closeIcon" aria-hidden="true">✕</span>
      </button>
    </div>
  );
}

export default Toast;
