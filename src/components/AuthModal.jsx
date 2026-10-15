import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Importer useNavigate
import Auth from '../pages/auth/Auth';
import Register from '../pages/auth/Register';
import { X } from 'lucide-react';

function AuthModal({ isOpen, onClose, onLogin, mode = 'login' }) {
  const [isLoginView, setIsLoginView] = useState(mode === 'login');
  const navigate = useNavigate(); // 2. Initialiser le hook de navigation

  useEffect(() => {
    if (isOpen) setIsLoginView(mode === 'login');
  }, [isOpen, mode]);

  if (!isOpen) return null;

  // 3. Fonction pour gérer la redirection selon le rôle
  const handleSuccessLogin = (userData) => {
    // Exécuter la fonction parente pour sauvegarder le state/token
    onLogin(userData);
    onClose(); // Fermer la modale

    const role = userData.role || userData.roles?.[0];

    switch (role) {
      case 'ADMIN':

        navigate('/admin');
        break;

      case 'VENDEUR':

        navigate('/vendeur');
        break;

      case 'CLIENT':

        navigate('/mes-commandes');
        break;

      default:
        navigate('/'); // Accueil par défaut
        break;
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <button onClick={onClose} style={styles.closeBtn}>
          <X size={24} />
        </button>

        {isLoginView ? (
          <>
            {/* On passe notre nouvelle fonction handleSuccessLogin ici */}
            <Auth onLogin={handleSuccessLogin} />
            <p style={styles.switchText}>
              Pas encore de compte ?
              <span onClick={() => setIsLoginView(false)} style={styles.link}> Créez-en un</span>
            </p>
          </>
        ) : (
          <>
            <Register onRegisterSuccess={() => setIsLoginView(true)} />
            <p style={styles.switchText}>
              Déjà un compte ?
              <span onClick={() => setIsLoginView(true)} style={styles.link}> Connectez-vous</span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
  },
modal: {
  backgroundColor: 'white', padding: '30px', borderRadius: '12px',
  width: '90%', maxWidth: '560px',   // était 400px
  position: 'relative', boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
  maxHeight: '90vh', overflowY: 'auto'  // évite que le bas soit coupé
},
  closeBtn: {
    position: 'absolute', top: '10px', right: '10px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer'
  },
  switchText: { textAlign: 'center', marginTop: '15px', fontSize: '14px' },
  link: { color: '#3730A3', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }
};

export default AuthModal;