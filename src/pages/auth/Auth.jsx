import React, { useState } from 'react';
import axios from 'axios';
import { LogIn, Mail, Lock, AlertCircle } from 'lucide-react';
import { useNavigate, Link } from "react-router-dom";

function Login({ onLogin }) {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

   axios.post("http://localhost:9090/api/users/login", credentials)
     .then(res => {
       const userData = res.data;

       if (onLogin) onLogin(userData);

       // Récupération du rôle
       const role = userData.role || userData.roles?.[0];

       // Redirection selon VOS routes définies dans App.jsx :
       if (role === 'ADMIN') {
         navigate('/admin');
       } else if (role === 'VENDEUR' ) {
         navigate('/vendeur');
       } else if (role === 'CLIENT' ) {
         navigate('/mes-commandes');
       } else {
         navigate('/');
       }
     })
     .catch(err => {
       console.error("Erreur de connexion :", err);
       setError("Email ou mot de passe incorrect");
     });
}
  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <LogIn size={40} color="#2563eb" />
          <h2 style={styles.title}>Bon retour !</h2>
          <p style={styles.subtitle}>Connectez-vous à votre compte</p>
        </div>

        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <Mail size={20} style={styles.icon} />
            <input
              name="email" type="email" placeholder="Email"
              onChange={handleChange} style={styles.input} required
            />
          </div>

          <div style={styles.inputGroup}>
            <Lock size={20} style={styles.icon} />
            <input
              name="password" type="password" placeholder="Mot de passe"
              onChange={handleChange} style={styles.input} required
            />
          </div>

          <button type="submit" style={styles.button}>
            Se connecter
          </button>
        </form>

        <p style={styles.footerText}>
          Pas encore de compte ? <Link to="/register" style={{ color: '#3730A3' }}>S'inscrire</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    padding: '0'
  },
  card: {
    backgroundColor: '#ffffff',
    padding: '30px',
    borderRadius: '15px',
    width: '100%',
    maxWidth: '100%',
  },
  header: { textAlign: 'center', marginBottom: '30px' },
  title: { margin: '10px 0 5px 0', fontSize: '24px', fontWeight: 'bold', color: '#1e293b' },
  subtitle: { color: '#64748b', fontSize: '14px' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  inputGroup: { position: 'relative', display: 'flex', alignItems: 'center' },
  icon: { position: 'absolute', left: '12px', color: '#94a3b8' },
  input: { width: '100%', padding: '12px 12px 12px 40px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '16px', outline: 'none', transition: '0.3s' },
  button: { padding: '14px', backgroundColor: '#3730A3', color: 'white', border: 'none', borderRadius: '10px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: '0.3s' },
  errorBox: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fef2f2', color: '#dc2626', padding: '10px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
  footerText: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#64748b' }
};

export default Login;