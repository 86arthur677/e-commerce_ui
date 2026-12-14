import React, { useState } from 'react';
import axios from 'axios';
import { useNotification } from '../pages/context/NotificationContext';

const API = 'http://localhost:9090';
const ROLES = { CLIENT: 'Client', VENDEUR: 'Vendeur', ADMIN: 'Administrateur' };
const MDP_VIDE = { ancien: '', nouveau: '', confirmation: '' };

function MonProfil({ user, onUserUpdate }) {
  const notifier = useNotification();
  const [infos, setInfos] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    tel: user?.tel || '',
    adresse: user?.adresse || '',
  });
  const [mdp, setMdp] = useState(MDP_VIDE);
  const [envoiInfos, setEnvoiInfos] = useState(false);
  const [envoiMdp, setEnvoiMdp] = useState(false);

  // 1. NOUVEL ÉTAT POUR GÉRER L'OUVERTURE DU MODAL
  const [modalMdpOuvert, setModalMdpOuvert] = useState(false);

  if (!user) return null;

  const changerInfos = (e) => setInfos({ ...infos, [e.target.name]: e.target.value });
  const changerMdp = (e) => setMdp({ ...mdp, [e.target.name]: e.target.value });

  // Fonction pour fermer le modal et vider les champs
  const fermerModalMdp = () => {
    setModalMdpOuvert(false);
    setMdp(MDP_VIDE);
  };

  const enregistrerInfos = (e) => {
    e.preventDefault();
    if (envoiInfos) return;

    setEnvoiInfos(true);
    axios.put(`${API}/api/users/${user.id}/profil`, infos)
      .then(res => {
        const r = res.data;
        onUserUpdate({ ...user, nom: r.nom, prenom: r.prenom, tel: r.tel, adresse: r.adresse });
        notifier('Profil mis à jour.', 'succes');
      })
      .catch(err => {
        console.error(err);
        notifier(err.response?.data?.message || 'Impossible de mettre à jour le profil.', 'erreur');
      })
      .finally(() => setEnvoiInfos(false));
  };

  const enregistrerMdp = (e) => {
    e.preventDefault();
    if (envoiMdp) return;

    if (mdp.nouveau.length < 6) {
      notifier('Le nouveau mot de passe doit contenir au moins 6 caractères.', 'erreur');
      return;
    }
    if (mdp.nouveau !== mdp.confirmation) {
      notifier('La confirmation ne correspond pas au nouveau mot de passe.', 'erreur');
      return;
    }
    if (mdp.nouveau === mdp.ancien) {
      notifier("Le nouveau mot de passe doit être différent de l'ancien.", 'erreur');
      return;
    }

    setEnvoiMdp(true);
    axios.put(`${API}/api/users/${user.id}/mot-de-passe`, {
      ancienMotDePasse: mdp.ancien,
      nouveauMotDePasse: mdp.nouveau,
    })
      .then(() => {
        notifier('Mot de passe modifié.', 'succes');
        // 2. ON FERME LE MODAL UNE FOIS LE MOT DE PASSE MODIFIÉ
        fermerModalMdp();
      })
      .catch(err => {
        console.error(err);
        notifier(err.response?.data?.message || 'Impossible de modifier le mot de passe.', 'erreur');
      })
      .finally(() => setEnvoiMdp(false));
  };

  const initiale = (user.prenom || user.nom || '?').charAt(0).toUpperCase();

  return (
    <div style={s.page}>
      <div style={s.entete}>
        <div style={s.avatar} aria-hidden="true">{initiale}</div>
        <div>
          <h2 style={s.titre}>{user.prenom} {user.nom}</h2>
          <div style={s.role}>{ROLES[user.role] || user.role}</div>
        </div>
      </div>

      {/* INFORMATIONS PERSONNELLES */}
      <form style={s.panneau} onSubmit={enregistrerInfos}>
        <h3 style={s.sousTitre}>Mes informations</h3>
        <p style={s.aide}>Votre téléphone et votre adresse servent à la livraison de vos commandes.</p>

        <div style={s.form}>
          <div style={s.ligne}>
            <div style={s.champ}>
              <label htmlFor="pf-prenom" style={s.label}>Prénom</label>
              <input id="pf-prenom" name="prenom" value={infos.prenom} onChange={changerInfos} style={s.input} required />
            </div>
            <div style={s.champ}>
              <label htmlFor="pf-nom" style={s.label}>Nom</label>
              <input id="pf-nom" name="nom" value={infos.nom} onChange={changerInfos} style={s.input} required />
            </div>
          </div>

          <label htmlFor="pf-email" style={s.label}>Adresse e-mail</label>
          <input id="pf-email" value={user.email || ''} disabled style={{ ...s.input, ...s.inputDesactive }} />
          <span style={s.aide}>Cette adresse sert à vous connecter, elle ne peut pas être modifiée ici.</span>

          <label htmlFor="pf-tel" style={s.label}>Téléphone</label>
          <input id="pf-tel" name="tel" type="tel" value={infos.tel} onChange={changerInfos} style={s.input} />

          <label htmlFor="pf-adresse" style={s.label}>Adresse de livraison</label>
          <input
            id="pf-adresse" name="adresse" value={infos.adresse} onChange={changerInfos}
            placeholder="Ville, quartier" style={s.input}
          />

          <button
            type="submit" disabled={envoiInfos}
            style={{ ...s.btn, opacity: envoiInfos ? 0.7 : 1, cursor: envoiInfos ? 'wait' : 'pointer' }}
          >
            {envoiInfos ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </div>
      </form>

      {/* link pour ouvrir le modal */}
      <div style={s.panneau}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ ...s.sousTitre, marginBottom: '4px' }}>Sécurité du compte</h3>
            <p style={{ ...s.aide, margin: 0 }}>Vous pouvez modifier votre mot de passe à tout moment.</p>
          </div>
          <button
            type="button"
            onClick={() => setModalMdpOuvert(true)}
            style={s.btnSecondaire}
          >
            Modifier le mot de passe
          </button>
        </div>
      </div>

      {/* le modal du mot de passe*/}
      {modalMdpOuvert && (
        <div style={s.modalOverlay} onClick={fermerModalMdp}>
          {/* e.stopPropagation() empêche le modal de se fermer si on clique à l'intérieur */}
          <div style={s.modalContenu} onClick={(e) => e.stopPropagation()}>

            <div style={s.modalEntete}>
              <h3 style={{ ...s.sousTitre, margin: 0 }}>Changer le mot de passe</h3>
              <button type="button" onClick={fermerModalMdp} style={s.btnFermerCroix}>✕</button>
            </div>

            <p style={s.aide}>Choisissez un mot de passe d'au moins 6 caractères.</p>

            <form onSubmit={enregistrerMdp} style={s.form}>
              <label htmlFor="pf-ancien" style={s.label}>Mot de passe actuel</label>
              <input
                id="pf-ancien" name="ancien" type="password" autoComplete="current-password"
                value={mdp.ancien} onChange={changerMdp} style={s.input} required
              />

              <label htmlFor="pf-nouveau" style={s.label}>Nouveau mot de passe</label>
              <input
                id="pf-nouveau" name="nouveau" type="password" autoComplete="new-password"
                value={mdp.nouveau} onChange={changerMdp} style={s.input} required
              />

              <label htmlFor="pf-confirmation" style={s.label}>Confirmer le nouveau mot de passe</label>
              <input
                id="pf-confirmation" name="confirmation" type="password" autoComplete="new-password"
                value={mdp.confirmation} onChange={changerMdp} style={s.input} required
              />

              <div style={s.modalActions}>
                <button type="button" onClick={fermerModalMdp} style={s.btnAnnuler}>
                  Annuler
                </button>
                <button
                  type="submit" disabled={envoiMdp}
                  style={{ ...s.btn, opacity: envoiMdp ? 0.7 : 1, cursor: envoiMdp ? 'wait' : 'pointer' }}
                >
                  {envoiMdp ? 'Modification...' : 'Valider'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}


const s = {
  page: { maxWidth: 640, margin: '0 auto', padding: '8px 0 40px' },
  entete: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 },
  avatar: {
    width: 56, height: 56, borderRadius: '50%', background: '#3730A3', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, flexShrink: 0,
  },
  titre: { fontSize: 24, fontWeight: 800, color: '#1e1b4b', margin: 0 },
  role: { color: '#64748b', fontSize: 14, marginTop: 2 },

  panneau: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 22, marginBottom: 20 },
  sousTitre: { fontSize: 17, fontWeight: 700, color: '#1e1b4b', margin: '0 0 4px' },
  aide: { color: '#64748b', fontSize: 13, margin: '0 0 14px' },

  form: { display: 'flex', flexDirection: 'column', gap: 6 },
  ligne: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  champ: { flex: '1 1 220px', display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 },
  label: { fontSize: 13, fontWeight: 700, color: '#475569', marginTop: 8 },
  input: {
    padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', outline: 'none',
    fontSize: 14, fontFamily: 'inherit', width: '100%', boxSizing: 'border-box',
  },
  inputDesactive: { background: '#f1f5f9', color: '#64748b', cursor: 'not-allowed' },
  btn: {
    alignSelf: 'flex-start', marginTop: 14, padding: '11px 20px', background: '#3730A3', color: '#fff',
    border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 15,
  },

  btnSecondaire: {padding: '10px 16px',background: '#f1f5f9',border: '1px solid #cbd5e1',borderRadius: 8, cursor: 'pointer',
    fontWeight: 700,fontSize: 14,color: '#1e1b4b',},

  modalOverlay: {position: 'fixed',top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(30, 27, 75, 0.5)',
    display: 'flex',justifyContent: 'center', alignItems: 'center',zIndex: 1000,padding: 20,},
  modalContenu: {background: '#fff',padding: 24,borderRadius: 12,width: '100%',maxWidth: 440,
    boxShadow: '0 10px 25px rgba(0,0,0,0.15)',border: '1px solid #e2e8f0', },

  modalEntete: {display: 'flex',justifyContent: 'space-between', alignItems: 'center',marginBottom: 4, },

  btnFermerCroix: {background: 'none', border: 'none',fontSize: 18, cursor: 'pointer',color: '#64748b',padding: 4,lineHeight: 1, },

  modalActions: {display: 'flex',justifyContent: 'flex-end', gap: 10,marginTop: 8,},

  btnAnnuler: {marginTop: 14,padding: '11px 20px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer',
    color: '#475569',fontWeight: 700, fontSize: 15,},
};

export default MonProfil;