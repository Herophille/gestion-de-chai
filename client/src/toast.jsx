import { createContext, useContext, useState, useCallback } from 'react';

const ToastCtx = createContext(null);

let _uid = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((msg, type = 'info', duration = 4000) => {
    const id = ++_uid;
    setToasts(t => [...t, { id, msg, type }]);
    if (duration > 0) setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), duration);
  }, []);

  const dismiss = useCallback((id) => setToasts(t => t.filter(x => x.id !== id)), []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-container" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`} role="alert">
            <span style={{ flex: 1 }}>{t.msg}</span>
            <button
              onClick={() => dismiss(t.id)}
              className="btn btn-ghost btn-sm"
              style={{ color: 'inherit', opacity: 0.7, padding: '2px 4px', marginLeft: 4 }}
              aria-label="Fermer"
            >×</button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useToast must be inside ToastProvider');
  return ctx;
}
