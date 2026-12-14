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
  return `${API}/images-produits/${encodeURIComponent(img)}`;
};

function Panier({ user }) {
  const { articles, changerQuantite, retirer, vider, total } = useCart();
  const [adresse, setAdresse] = useState(user?.adresse || '');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [commande, setCommande] = useState(null);
   const [paiement, setPaiement] = useState(false);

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
      .catch((err) => setErreur(err.response?.data?.message || "Erreur lors de la commande."))
      .finally(() => setEnvoi(false));
  };

  const payer = () => {
    setErreur('');
    setPaiement(true);

    axios
      .post(`${API}/api/commandes/${commande.id}/payer`)
      .then((res) => {
        window.location.href = res.data.link; // redirection vers la page Campay
      })
      .catch((err) => {
        setErreur(err.response?.data?.message || "Impossible de démarrer le paiement.");
        setPaiement(false);
      });
  };

 if (commande) {
   return (
     <div style={styles.page}>
       <div style={styles.confirmation}>
         <h2 style={{ color: '#3730A3', marginTop: 0 }}>Commande enregistrée !</h2>
         <p>Votre commande n°{commande.id} de <strong>{formatPrix(commande.montantTotal)} FCFA</strong> est en attente de paiement.</p>
         <p>Adresse : {commande.adresseLivraison}</p>

         {erreur && <div style={styles.erreur}>{erreur}</div>}

         <button
           onClick={payer}
           disabled={paiement}
           style={{
             ...styles.btnCommander,
             opacity: paiement ? 0.6 : 1,
             cursor: paiement ? 'not-allowed' : 'pointer',
             marginBottom: 15
           }}
         >
           {paiement ? 'Redirection...' : 'Payer avec Mobile Money'}
         </button>

         <div>
           <Link to="/" style={styles.lien}>Continuer mes achats</Link>
         </div>
       </div>
     </div>
   );
 }

  if (articles.length === 0) {
    return (
      <div style={styles.page}>
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <h2>Votre panier est vide</h2>
          <Link to="/" style={styles.lien}>Voir les produits</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h2 style={{ color: '#3730A3', marginBottom: 20 }}>Mon Panier</h2>

      {/* Liste des produits */}
      {articles.map((a) => (
        <div key={a.id} style={styles.ligne}>
          {getImage(a.image) ? (
            <img
              src={getImage(a.image)}
              alt={a.nom}
              style={styles.image}
              onError={(e) => e.target.style.display = 'none'}
            />
          ) : (
            <div style={{ ...styles.image, ...styles.imageVide }}>
              {a.nom?.charAt(0).toUpperCase()}
            </div>
          )}

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.nom}>{a.nom}</div>
            <div style={styles.prix}>{formatPrix(a.prix)} FCFA</div>
          </div>

          <div style={styles.quantite}>
            <button style={styles.btnQte} onClick={() => changerQuantite(a.id, a.quantite - 1)}>
              <Minus size={14} />
            </button>
            <span style={{ fontWeight: 'bold', width: 20, textAlign: 'center' }}>{a.quantite}</span>
            <button style={styles.btnQte} onClick={() => changerQuantite(a.id, a.quantite + 1)}>
              <Plus size={14} />
            </button>
          </div>

          <div style={styles.sousTotal}>{formatPrix(a.prix * a.quantite)} FCFA</div>

          <button style={styles.btnSuppr} onClick={() => retirer(a.id)}>
            <Trash2 size={18} />
          </button>
        </div>
      ))}

      {/* Bloc Récapitulatif */}
      <div style={styles.recap}>
        <label style={{ fontWeight: 600 }}>Adresse de livraison</label>
        <input
          value={adresse}
          onChange={(e) => setAdresse(e.target.value)}
          placeholder="Ville, quartier, repère..."
          style={styles.input}
        />

        <div style={styles.total}>Total : {formatPrix(total)} FCFA</div>

        {erreur && <div style={styles.erreur}>{erreur}</div>}

        <button
          onClick={commander}
          disabled={envoi || !adresse.trim()}
          style={{
            ...styles.btnCommander,
            opacity: envoi || !adresse.trim() ? 0.6 : 1,
            cursor: envoi || !adresse.trim() ? 'not-allowed' : 'pointer'
          }}
        >
          {envoi ? 'Traitement...' : 'Passer la commande'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 800, margin: '20px auto', padding: '0 20px' },
  ligne: { display: 'flex', alignItems: 'center', gap: 14, padding: 12, border: '1px solid #e2e8f0', borderRadius: 10, marginBottom: 10, backgroundColor: 'white' },
  image: { width: 60, height: 60, objectFit: 'cover', borderRadius: 8 },
  imageVide: { backgroundColor: '#f1f5f9', color: '#3730A3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 20 },
  nom: { fontWeight: 600, color: '#1e293b' },
  prix: { color: '#64748b', fontSize: 13 },
  quantite: { display: 'flex', alignItems: 'center', gap: 10 },
  btnQte: { width: 28, height: 28, border: '1px solid #cbd5e1', borderRadius: 6, cursor: 'pointer', backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  sousTotal: { width: 100, textAlign: 'right', fontWeight: 700, color: '#e11d2e' },
  btnSuppr: { border: 'none', background: 'none', color: '#94a3b8', cursor: 'pointer' },
  recap: { marginTop: 20, padding: 20, border: '1px solid #e2e8f0', borderRadius: 10, backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: 15 },
  input: { padding: 12, borderRadius: 6, border: '1px solid #cbd5e1', outline: 'none' },
  total: { fontSize: 22, fontWeight: 800, color: '#3730A3' },
  erreur: { color: '#dc2626', fontSize: 14, fontWeight: 'bold' },
  btnCommander: { padding: 16, backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: 8, fontWeight: 800, fontSize: 16 },
  confirmation: { padding: 40, border: '1px solid #e2e8f0', borderRadius: 12, backgroundColor: 'white', textAlign: 'center' },
  lien: { color: '#3730A3', fontWeight: 600, textDecoration: 'none' }
};

export default Panier;