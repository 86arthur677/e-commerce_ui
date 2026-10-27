import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Edit, Trash2 } from 'lucide-react';

const STATUTS = ['EN_ATTENTE', 'EN_PREPARATION', 'EXPEDIEE', 'LIVREE', 'ANNULEE']; 

function DashboardVendeur({ user }) {
  const [onglet, setOnglet] = useState('stats');
  const [stats, setStats] = useState(null);
  const [produits, setProduits] = useState([]);
  const [lignes, setLignes] = useState([]);

  const base = `http://localhost:9090/api/vendeur/${user?.vendeurId}`;

  const charger = () => {
    axios.get(`${base}/stats`).then(r => setStats(r.data));
    axios.get(`${base}/produits`).then(r => setProduits(r.data));
    axios.get(`${base}/commandes`).then(r => setLignes(r.data));
  };

  useEffect(() => { 
    if (user?.vendeurId) charger(); 
  }, [user]);

  if (!user?.vendeurId) return <p style={{ padding: 20 }}>Vous n'avez pas de compte vendeur.</p>;
  if (user.statutVendeur !== 'VALIDE')
    return <p style={{ padding: 20 }}>Votre demande de vendeur est : {user.statutVendeur}. Le dashboard sera disponible après validation.</p>;

  const changerStatut = (ligneId, statut) =>
    axios.put(`${base}/lignes/${ligneId}/statut`, null, { params: { statut } })
      .then(charger)
      .catch(() => alert('Erreur lors du changement de statut'));

  const btn = (nom, label) => (
    <button onClick={() => setOnglet(nom)} style={{
      padding: '8px 16px', border: 'none', borderRadius: 6, cursor: 'pointer', marginRight: 8,
      background: onglet === nom ? '#3730A3' : '#e5e7eb', color: onglet === nom ? '#fff' : '#111'
    }}>{label}</button>
  );

  const supprimer = async (id) => {
  if (window.confirm("Voulez-vous vraiment supprimer ce produit ?")) {
    try {
      await axios.delete(`http://localhost:9090/api/produits/${id}`);
     
      setProduits(produits.filter(p => p.id !== id));
      alert("Produit supprimé avec succès");
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);
      alert("Erreur lors de la suppression");
    }
  }
};

/*const handleUpdate = async (e) => {
  e.preventDefault();
  try {
    await axios.put(`http://localhost:9090/api/produits/${produitAModifier.id}`, produitAModifier);
    alert("Produit mis à jour !");
    setProduitAModifier(null); // Ferme le formulaire
    chargerProduits(); // Recharge la liste (la fonction que tu utilises pour fetch les produits)
  } catch (error) {
    console.error("Erreur update :", error);
  }
};*/ //la fonction pour modifier un produit en temps que vendeur
  const carte = { border: '1px solid #d1d9e6', borderRadius: 10, padding: 16, background: '#fff', marginBottom: 12 };

  return (
    <div style={{ maxWidth: 1000, margin: '30px auto', padding: 20 }}>
      <h2 style={{ color: '#3730A3' }}>Espace vendeur</h2>
      <div style={{ marginBottom: 20 }}>
        {btn('stats', 'Statistiques')}
        {btn('produits', 'Mes produits')}
        {btn('commandes', 'Commandes reçues')}
      </div>

      {onglet === 'stats' && stats && (
        <div style={{ display: 'flex', gap: 16}}>
          <div style={{ ...carte, flex: 1,backgroundColor: '#002d72', color: '#fff' }}><h3 style={{color: '#fff'}}>{stats.nombreProduits}</h3>Produits</div>
          <div style={{ ...carte, flex: 1,backgroundColor: '#002d72', color: '#fff' }}><h3 style={{color: '#fff'}}>{stats.nombreVentes}</h3>Articles vendus</div>
          <div style={{ ...carte, flex: 1,backgroundColor: '#002d72', color: '#fff' }}><h3 style={{color: '#fff'}}>{Number(stats.chiffreAffaires).toLocaleString('fr-FR')} FCFA</h3>Chiffre d'affaires</div>
        </div>
      )}

    {onglet === 'produits' && (
      <>
        <Link to="/add-product" style={{
          display: 'inline-block', marginBottom: 16, padding: '10px 18px',
          background: '#10B981', color: '#fff', borderRadius: 6,
          textDecoration: 'none', fontWeight: 700
        }}>
          + Ajouter un produit
        </Link>

        {produits.length === 0 ? <p>Aucun produit.</p> :
          produits.map(p => (
            <div key={p.id} style={{ ...carte, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>
                <strong>{p.Nom}</strong> · {Number(p.prix).toLocaleString('fr-FR')} FCFA · Stock : {p.stock}
              </span>
              <span style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setProduitAModifier(p)} title="Modifier"
                  style={{ border: 'none', background: '#e0e7ff', padding: 8, borderRadius: 6, cursor: 'pointer' }}>
                  <Edit size={16} />
                </button>
                <button onClick={() => supprimer(p.id)} title="Supprimer"
                  style={{ border: 'none', background: '#fee2e2', padding: 8, borderRadius: 6, cursor: 'pointer' }}>
                  <Trash2 size={16} />
                </button>
              </span>
            </div>
          ))}
      </>
    )}

{onglet === 'commandes' && (
  lignes.length === 0 ? (
    <p>Aucune commande reçue.</p>
  ) : (
    lignes.map(l => (
      <div
        key={l.ligneId}
        style={{
          ...carte,
          backgroundColor: '#002d72',
          color: '#FFFFFF',
          padding: '12px 16px',
          marginBottom: '10px',
          borderRadius: '8px',
          maxWidth: '650px',
          fontSize: '14px',
          boxSizing: 'border-box'
        }}
      >
        <strong>{l.nomProduit}</strong> × {l.quantite} ·{' '}
        {Number(l.prixTotal).toLocaleString('fr-FR')} FCFA

        <p
          style={{
            margin: '6px 0 10px',
            fontSize: '12px',
            color: '#E5E7EB',
            lineHeight: '1.5',
            overflowWrap: 'anywhere'
          }}
        >
          Commande n°{l.commandeId} ·{' '}
          {new Date(l.dateCommande).toLocaleDateString('fr-FR')} ·{' '}
          {l.client} ({l.telClient}) · {l.adresseLivraison}
        </p>

        <select
          value={l.statut}
          onChange={e => changerStatut(l.ligneId, e.target.value)}
          style={{
            padding: '6px 10px',
            borderRadius: '6px',
            border: '1px solid #D1D5DB',
            backgroundColor: '#F9FAFB',
            color: '#374151',
            fontSize: '12px',
            cursor: 'pointer'
          }}
        >
          {STATUTS.map(s => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    ))
  )
)}

    </div>
  );
}

export default DashboardVendeur;