import React, { useState } from 'react';
import axios from 'axios';
import { useNotification } from '../context/NotificationContext'; // chemin à adapter

import { UserPlus, User, Mail, Lock, Phone, MapPin, Store, FileText } from 'lucide-react';

function Registre() {
   const [formData, setFormData] = useState({
     nom: '', prenom: '', email: '', password: '', tel: '', adresse: ''
   });
   const notifier = useNotification();
   const [veutVendre, setVeutVendre] = useState(false);
   const [boutique, setBoutique] = useState({
     nomBoutique: '', telephone: '', cni: '', numRCM: ''
   });

   const handleChange = (e) => {
     setFormData({ ...formData, [e.target.name]: e.target.value });
   };
   const handleBoutiqueChange = (e) => {
     setBoutique({ ...boutique, [e.target.name]: e.target.value });
   };

   const handleSubmit = (e) => {
     e.preventDefault();

     const payload = {
       ...formData,
       demandeVendeur: veutVendre ? boutique : null
     };
     console.log("Envoyé :", payload);

     axios.post("http://localhost:9090/api/users/register", payload)
  .then(() => {
    notifier(
      veutVendre
        ? 'Compte créé. Votre demande de vendeur est en attente de validation.'
        : 'Compte créé. Vous pouvez vous connecter.',
      'succes'
    );
    onRegisterSuccess && onRegisterSuccess();
  })
  .catch(err => notifier(err.response?.data?.message || 'Impossible de créer le compte.', 'erreur'));
   };
  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* EN-TETE */}
        <div style={styles.header}>
          <div style={styles.iconCircle}>
            <UserPlus size={32} color="#3730A3" />
          </div>
          <h2 style={styles.title}>Créer un compte</h2>
          <p style={styles.subtitle}>Rejoignez le E-commerce Cameroun</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* LIGNE : NOM ET PRENOM */}
          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <User size={18} style={styles.inputIcon} />
              <input
                name="Nom" placeholder="Nom"
                onChange={handleChange} style={styles.input} required
              />
            </div>
            <div style={styles.inputGroup}>
              <User size={18} style={styles.inputIcon} />
              <input
                name="prenom" placeholder="Prénom"
                onChange={handleChange} style={styles.input} required
              />
            </div>
          </div>

          {/* EMAIL */}
          <div style={styles.inputGroup}>
            <Mail size={18} style={styles.inputIcon} />
            <input
              name="email" type="email" placeholder="Adresse Email"
              onChange={handleChange} style={styles.input} required
            />
          </div>

          {/* MOT DE PASSE */}
          <div style={styles.inputGroup}>
            <Lock size={18} style={styles.inputIcon} />
            <input
              name="password" type="password" placeholder="Mot de passe"
              onChange={handleChange} style={styles.input} required
            />
          </div>

      {/* LIGNE : TELEPHONE ET VILLE */}
      <div style={styles.row}>
        <div style={styles.inputGroup}>
          <Phone size={18} style={styles.inputIcon} />
          <input
            name="tel" placeholder="Téléphone"
            onChange={handleChange} style={styles.input}
          />
        </div>
        <div style={styles.inputGroup}>
          <MapPin size={18} style={styles.inputIcon} />
          <input
            name="adresse" placeholder="Ville, Quartier"
            onChange={handleChange} style={styles.input}
          />
        </div>
      </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
            <input type="checkbox" checked={veutVendre} onChange={(e) => setVeutVendre(e.target.checked)} />
            Je veux vendre mes produits Mon E-commerce
          </label>

          {veutVendre && (
            <>
              <div style={styles.inputGroup}>
                <Store size={18} style={styles.inputIcon} />
                <input name="nomBoutique" placeholder="Nom de la boutique" onChange={handleBoutiqueChange} style={styles.input} required />
              </div>
              <div style={styles.inputGroup}>
                <Phone size={18} style={styles.inputIcon} />
                <input name="telephone" placeholder="Téléphone de la boutique" onChange={handleBoutiqueChange} style={styles.input} required />
              </div>
              <div style={styles.inputGroup}>
                <FileText size={18} style={styles.inputIcon} />
                <input name="cni" placeholder="Numéro de CNI" onChange={handleBoutiqueChange} style={styles.input} required />
              </div>
              <div style={styles.inputGroup}>
                <FileText size={18} style={styles.inputIcon} />
                <input name="numRCM" placeholder="Numéro RCM" onChange={handleBoutiqueChange} style={styles.input} required />
              </div>
            </>
          )}

          {/* BOUTON VALIDER */}
          <button type="submit" style={styles.button}>
            S'INSCRIRE MAINTENANT
          </button>
        </form>

        <p style={styles.footerText}>
          Vous avez déjà un compte ? <a href="/login" style={styles.link}>Se connecter</a>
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
  header: {
    textAlign: 'center',
    marginBottom: '30px',
  },
  iconCircle: {
    width: '70px',
    height: '70px',
    backgroundColor: '#f0f4f8',
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    margin: '0 auto 15px auto'
  },
  title: {
    fontSize: '24px',
    color: '#3730A3',
    fontWeight: 'bold',
    margin: '0'
  },
  subtitle: {
    fontSize: '14px',
    color: '#666',
    marginTop: '5px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px'
  },
  row: {
    display: 'flex',
    gap: '15px',
    width: '100%'
  },
  inputGroup: {
    position: 'relative',
    flex: 1,
    display: 'flex',
    alignItems: 'center'
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    color: '#3730A3'
  },
  input: {
    width: '100%',
    padding: '12px 12px 12px 40px',
    borderRadius: '8px',
    border: '1px solid #d1d9e6',
    fontSize: '15px',
    outline: 'none',
    backgroundColor: '#fcfcfc',
    transition: '0.3s'
  },
  button: {
    backgroundColor: '#3730A3',
    color: '#ffffff',
    border: 'none',
    padding: '15px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '10px',
    boxShadow: '0 4px 6px rgba(0,45,114,0.2)'
  },
  footerText: {
    textAlign: 'center',
    marginTop: '25px',
    fontSize: '14px',
    color: '#555'
  },
  link: {
    color: '#3730A3',
    fontWeight: 'bold',
    textDecoration: 'none'
  }
};

export default Registre;