import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

// Utilisation dans un composant :
//   const notifier = useNotification();
//   notifier('Produit ajouté.', 'succes');   // 'succes', 'erreur' ou 'info'

const NotificationContext = createContext(() => {});

export const useNotification = () => useContext(NotificationContext);

const TYPES = {
  succes: { fond: '#ecfdf5', bordure: '#10B981', texte: '#065f46', Icone: CheckCircle2 },
  erreur: { fond: '#fef2f2', bordure: '#ef4444', texte: '#991b1b', Icone: AlertCircle },
  info: { fond: '#eef2ff', bordure: '#3730A3', texte: '#312e81', Icone: Info },
};

export function NotificationProvider({ children }) {
  const [notifs, setNotifs] = useState([]);
  const compteur = useRef(0);

  const fermer = useCallback((id) => {
    setNotifs((liste) => liste.filter((n) => n.id !== id));
  }, []);

  const notifier = useCallback((message, type = 'info', duree = 4500) => {
    compteur.current += 1;
    const id = compteur.current;
    setNotifs((liste) => [...liste, { id, message, type }]);
    setTimeout(() => fermer(id), duree);
  }, [fermer]);

  return (
    <NotificationContext.Provider value={notifier}>
      {children}

      <style>{`
        @keyframes notif-entree {
          from { opacity: 0; transform: translateX(24px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .notif { animation: notif-entree .2s ease-out; }
        @media (prefers-reduced-motion: reduce) { .notif { animation: none; } }
      `}</style>

      <div
        aria-live="polite"
        style={{
          position: 'fixed', top: 16, right: 16, zIndex: 2000,
          display: 'flex', flexDirection: 'column', gap: 10,
          maxWidth: 'calc(100vw - 32px)', width: 360,
        }}
      >
        {notifs.map(({ id, message, type }) => {
          const t = TYPES[type] || TYPES.info;
          const Icone = t.Icone;
          return (
            <div
              key={id}
              className="notif"
              role={type === 'erreur' ? 'alert' : 'status'}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                background: t.fond, color: t.texte,
                border: `1px solid ${t.bordure}`, borderLeft: `4px solid ${t.bordure}`,
                borderRadius: 10, padding: '12px 14px', fontSize: 14, lineHeight: 1.4,
                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.12)',
              }}
            >
              <Icone size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ flex: 1 }}>{message}</span>
              <button
                type="button"
                onClick={() => fermer(id)}
                aria-label="Fermer la notification"
                style={{ border: 'none', background: 'transparent', color: t.texte, cursor: 'pointer', padding: 0, display: 'flex' }}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
}


