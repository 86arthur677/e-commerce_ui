import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';

const API = 'http://localhost:9090';

const formatPrix = (prix) => Number(prix).toLocaleString('fr-FR');

const getImage = (img) => {
  if (!img) return null;
  if (img.startsWith('http')) return img;
  const chemin = img.includes('/') ? img : `uploads/${img}`;
  return `${API}/${chemin.replace(/^\/+/, '')}`;
};

function Panier({ user }) {
    console.log("user dans Panier :", user);
  const { articles, changerQuantite, retirer, vider, total } = useCart();
  const [adresse, setAdresse] = useState(user?.adresse || '');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [commande, setCommande] = useState(null);

  const commander = () => {
    if (!user?.id) {
      setErreur('Veuillez vous connecter pour passer commande.');
      return;
    }
    if (!adresse.trim()) {
      setErreur("Veuillez saisir l'adresse de livraison.");
      return;
    }

    setErreur('');
    setEnvoi(true);

    axios
      .post(`${API}/api/commandes/creer`, {
        userId: user.id,
        adresseLivraison: adresse,
        lignes: articles.map((a) => ({ produitId: a.id, quantite: a.quantite })),
      })
      .then((res) => {
        setCommande(res.data);
        vider();
      })
      .catch((err) => setErreur(err.response?.data?.message || "Impossible de passer la commande."))
      .finally(() => setEnvoi(false));
  };

  // Écran de confirmation
  if (commande) {
    return (
      <div style={styles.page}>
        <div style={styles.confirmation}>
          <h2 style={{ color: '#3730A3', marginTop: 0 }}>Commande confirmée !</h2>
          <p>Votre commande n°{commande.id} de <strong>{formatPrix(commande.montantTotal)} FCFA</strong> a bien été enregistrée.</p>
          <p>Paiement à la livraison. Adresse : {commande.adresseLivraison}</p>
          <Link to="/" style={styles.lien}>Continuer mes achats</Link>
        </div>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div style={styles.page}>
        <h2>Votre panier est vide</h2>
        <Link to="/" style={styles.lien}>Voir les produits</Link>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h2>Mon panier</h2>

      {articles.map((a) => {
        const src = getImage(a.image);
        return (
          <div key={a.id} style={styles.ligne}>
            {src ? (
              <img src={src} alt={a.nom} style={styles.image} />
            ) : (
              <div style={{ ...styles.image, ...styles.imageVide }}>{a.nom.charAt(0).toUpperCase()}</div>
            )}

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={styles.nom}>{a.nom}</div>
              <div style={styles.prix}>{formatPrix(a.prix)} FCFA</div>
            </div>

            <div style={styles.quantite}>
              <button style={styles.btnQte} onClick={() => changerQuantite(a.id, a.quantite - 1)}><Minus size={14} /></button>
              <span>{a.quantite}</span>
              <button style={styles.btnQte} onClick={() => changerQuantite(a.id, a.quantite + 1)}><Plus size={14} /></button>
            </div>

            <div style={styles.sousTotal}>{formatPrix(a.prix * a.quantite)} FCFA</div>

            <button style={styles.btnSuppr} onClick={() => retirer(a.id)} title="Retirer">
              <Trash2 size={18} />
            </button>
          </div>
        );
      })}

      <div style={styles.recap}>
        <label style={{ fontWeight: 600 }}>Adresse de livraison</label>
        <input
          value={adresse}
          onChange={(e) => setAdresse(e.target.value)}
          placeholder="Ville, quartier, repère (ex: Douala, Akwa)"
          style={styles.input}
        />

        <div style={styles.total}>Total : {formatPrix(total)} FCFA</div>
        <div style={{ fontSize: 13, color: '#64748b' }}>Paiement à la livraison</div>

        {erreur && <div style={styles.erreur}>{erreur}</div>}

        <button
          onClick={commander}
          disabled={envoi || !adresse.trim()}
          style={{ ...styles.btnCommander, opacity: envoi || !adresse.trim() ? 0.6 : 1 }}
        >
          {envoi ? 'Envoi en cours...' : 'Passer la commande'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 800, margin: '0 auto', padding: '10px 0' },
  ligne: { display: 'flex', alignItems: 'center', gap: 14, padding: 12, border: '1px solid #e2e8f0', borderRadius: 10, marginBottom: 10, backgroundColor: 'white' },
  image: { width: 70, height: 70, objectFit: 'cover', borderRadius: 8 },
  imageVide: { backgroundColor: 'rgba(55,48,163,0.08)', color: '#3730A3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 24 },
  nom: { fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  prix: { color: '#64748b', fontSize: 14 },
  quantite: { display: 'flex', alignItems: 'center', gap: 10 },
  btnQte: { width: 28, height: 28, border: '1px solid #cbd5e1', borderRadius: 6, backgroundColor: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  sousTotal: { width: 110, textAlign: 'right', fontWeight: 700, color: '#e11d2e' },
  btnSuppr: { border: 'none', background: 'none', color: '#94a3b8', cursor: 'pointer' },
  recap: { marginTop: 20, padding: 16, border: '1px solid #e2e8f0', borderRadius: 10, backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: 10 },
  input: { padding: 10, borderRadius: 6, border: '1px solid #cbd5e1' },
  total: { fontSize: 22, fontWeight: 800, color: '#3730A3' },
  erreur: { backgroundColor: '#fef2f2', color: '#dc2626', padding: 10, borderRadius: 6, fontSize: 14 },
  btnCommander: { padding: 14, backgroundColor: '#10B981', color: '#064E3B', border: 'none', borderRadius: 8, fontWeight: 800, fontSize: 16, cursor: 'pointer' },
  confirmation: { padding: 24, border: '1px solid #e2e8f0', borderRadius: 12, backgroundColor: 'white' },
  lien: { color: '#3730A3', fontWeight: 600 },
};

export default Panier;