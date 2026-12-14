import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AddProduct from './AddProduct';
import { Edit, Trash2, Plus } from 'lucide-react';
import { useNotification } from '../context/NotificationContext'; // adaptez le chemin à l'emplacement du fichier

const API = 'http://localhost:9090';

const STATUTS = ['EN_ATTENTE', 'EN_PREPARATION', 'EXPEDIEE', 'LIVREE', 'ANNULEE'];

const LIBELLES = {
  EN_ATTENTE: 'En attente',
  EN_PREPARATION: 'En préparation',
  EXPEDIEE: 'Expédiée',
  LIVREE: 'Livrée',
  ANNULEE: 'Annulée',
};

// [fond, texte] pour chaque statut
const COULEURS = {
  EN_ATTENTE: ['#fef3c7', '#92400e'],
  EN_PREPARATION: ['#e0e7ff', '#3730a3'],
  EXPEDIEE: ['#dbeafe', '#1e40af'],
  LIVREE: ['#d1fae5', '#065f46'],
  ANNULEE: ['#fee2e2', '#991b1b'],
};
const couleurStatut = (statut) => COULEURS[statut] || ['#f1f5f9', '#475569'];

const MESSAGES_DEMANDE = {
  EN_ATTENTE: "Votre demande de vendeur est en attente de validation. Vous pourrez gérer vos produits dès qu'elle sera acceptée.",
  REFUSE: "Votre demande de vendeur a été refusée. Contactez l'administrateur pour en savoir plus.",
};

const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR');
const nomDuProduit = (p) => p.nom || p.Nom || 'Produit';
const urlImage = (p) =>
  p.image ? `${API}/images-produits/${encodeURIComponent(p.image)}` : null;

const s = {
  page: { maxWidth: 1100, margin: '0 auto', padding: '8px 0 40px' },
  message: { padding: 20, color: '#334155' },
  titre: { fontSize: 26, fontWeight: 800, color: '#1e1b4b', margin: '0 0 4px' },
  sousTitre: { color: '#64748b', margin: '0 0 24px', fontSize: 15 },

  onglets: { display: 'flex', gap: 28, borderBottom: '1px solid #e2e8f0', marginBottom: 24, flexWrap: 'wrap' },
  onglet: {
    background: 'none', border: 'none', borderBottom: '3px solid transparent', marginBottom: -1,
    padding: '10px 2px', fontSize: 15, fontWeight: 600, color: '#64748b', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: 8,
  },
  ongletActif: { color: '#3730A3', borderBottomColor: '#3730A3' },
  badge: { background: '#10B981', color: '#fff', borderRadius: 999, fontSize: 12, fontWeight: 700, padding: '1px 8px' },

  panneau: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, marginBottom: 20 },
  chiffres: { display: 'flex', flexWrap: 'wrap', padding: '16px 0' },
  chiffre: { flex: '1 1 200px', padding: '4px 28px', borderLeft: '1px solid #e2e8f0' },
  chiffrePremier: { borderLeft: 'none' },
  valeur: { fontSize: 24, fontWeight: 800, color: '#1e1b4b' },
  valeurGrande: { fontSize: 34, fontWeight: 800, color: '#3730A3' },
  label: { color: '#64748b', fontSize: 14, marginTop: 2 },

  btn: {
    background: '#3730A3', color: '#fff', border: 'none', borderRadius: 8,
    padding: '10px 18px', fontWeight: 700, cursor: 'pointer',
  },
  btnAjout: {
    display: 'inline-flex', alignItems: 'center', gap: 6, background: '#10B981', color: '#fff',
    border: 'none', borderRadius: 8, padding: '10px 18px', fontWeight: 700, fontSize: 15,
    cursor: 'pointer',
  },
  btnIcone: { border: 'none', padding: 8, borderRadius: 8, cursor: 'pointer', display: 'flex' },

  ligne: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    padding: '12px 0', borderTop: '1px solid #f1f5f9', flexWrap: 'wrap',
  },
  pastille: { fontSize: 12, fontWeight: 700, borderRadius: 999, padding: '3px 10px', whiteSpace: 'nowrap' },
};

// Photo du produit, ou une pastille avec l'initiale si elle ne charge pas
function Miniature({ produit }) {
  const [erreur, setErreur] = useState(false);
  const src = urlImage(produit);

  if (src && !erreur) {
    return (
      <img
        src={src}
        alt={nomDuProduit(produit)}
        onError={() => setErreur(true)}
        style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
      />
    );
  }
  return (
    <div style={{
      width: 52, height: 52, borderRadius: 8, flexShrink: 0, background: '#e0e7ff', color: '#3730A3',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18,
    }}>
      {nomDuProduit(produit).charAt(0).toUpperCase()}
    </div>
  );
}

const cleJour = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// Total des ventes de chacun des 7 derniers jours (les articles annulés sont exclus)
const ventesSur7Jours = (lignes) => {
  const jours = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    jours.push({ date: d, cle: cleJour(d), total: 0 });
  }
  lignes
    .filter(l => l.statut !== 'ANNULEE')
    .forEach(l => {
      const jour = jours.find(j => j.cle === cleJour(new Date(l.dateCommande)));
      if (jour) jour.total += Number(l.prixTotal || 0);
    });
  return jours;
};

// Montant court au-dessus des barres : 10500 devient 10,5 k
const montantCourt = (n) =>
  n >= 1000
    ? `${(n / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} k`
    : String(n);

function GraphiqueVentes({ lignes }) {
  const jours = ventesSur7Jours(lignes);
  const total = jours.reduce((somme, j) => somme + j.total, 0);
  const max = Math.max(...jours.map(j => j.total), 0);
  const HAUTEUR = 110;

  return (
    <div style={s.panneau}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontWeight: 700, color: '#1e1b4b' }}>Ventes des 7 derniers jours</div>
        <div style={s.label}>{fcfa(total)} FCFA</div>
      </div>

      {max === 0 ? (
        <p style={{ ...s.label, margin: '16px 0 4px' }}>
          Aucune vente sur les 7 derniers jours.
        </p>
      ) : (
        <div
          role="img"
          aria-label={`Ventes par jour sur les 7 derniers jours, total ${fcfa(total)} FCFA`}
          style={{ display: 'flex', alignItems: 'flex-end', gap: 10, marginTop: 20 }}
        >
          {jours.map((j, i) => {
            const aujourdhui = i === jours.length - 1;
            const barre = j.total > 0 ? Math.max(6, Math.round((j.total / max) * HAUTEUR)) : 2;
            return (
              <div
                key={j.cle}
                title={`${j.date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} : ${fcfa(j.total)} FCFA`}
                style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end' }}
              >
                <div style={{ fontSize: 11, color: '#64748b', height: 16 }}>
                  {j.total > 0 ? montantCourt(j.total) : ''}
                </div>
                <div style={{
                  width: '100%', maxWidth: 44, height: barre, borderRadius: '6px 6px 0 0',
                  background: j.total > 0 ? '#3730A3' : '#e2e8f0',
                }} />
                <div style={{
                  fontSize: 12, marginTop: 6, color: aujourdhui ? '#1e1b4b' : '#64748b',
                  fontWeight: aujourdhui ? 700 : 500,
                }}>
                  {j.date.toLocaleDateString('fr-FR', { weekday: 'short' })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DashboardVendeur({ user, produits: produitsApp, setProduitAModifier, rafraichirProduits }) {
  const notifier = useNotification();
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const [onglet, setOnglet] = useState('stats');
  const [stats, setStats] = useState(null);
  const [produits, setProduits] = useState([]);
  const [lignes, setLignes] = useState([]);

  const base = `${API}/api/vendeur/${user?.vendeurId}`;

  const charger = () => {
    axios.get(`${base}/stats`).then(r => setStats(r.data)).catch(e => console.error(e));
    axios.get(`${base}/produits`).then(r => setProduits(r.data)).catch(e => console.error(e));
    axios.get(`${base}/commandes`).then(r => setLignes(r.data)).catch(e => console.error(e));
  };

  // On recharge aussi quand App met à jour sa liste de produits (après une modification)
  useEffect(() => {
    if (user?.vendeurId) charger();
  }, [user, produitsApp]);

  if (!user?.vendeurId) {
    return <p style={s.message}>Vous n'avez pas de compte vendeur.</p>;
  }
  if (user.statutVendeur !== 'VALIDE') {
    return (
      <p style={s.message}>
        {MESSAGES_DEMANDE[user.statutVendeur] || "Votre compte vendeur n'est pas encore actif."}
      </p>
    );
  }

  const changerStatut = (ligneId, statut) =>
    axios.put(`${base}/lignes/${ligneId}/statut`, null, { params: { statut } })
      .then(() => {
        charger();
        notifier('Statut mis à jour.', 'succes');
      })
      .catch(() => notifier('Impossible de changer le statut. Réessayez.', 'erreur'));

  const supprimer = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce produit ?')) return;
    try {
      await axios.delete(`${API}/api/produits/${id}`);
      charger();
      notifier('Produit supprimé.', 'succes');
    } catch (error) {
      console.error('Erreur lors de la suppression :', error);
      notifier("Suppression impossible. Si ce produit a déjà été commandé, il ne peut pas être supprimé.", 'erreur');
    }
  };

  const modifier = (produit) => {
    if (setProduitAModifier) setProduitAModifier(produit);
  };

  const aTraiter = lignes.filter(l => l.statut === 'EN_ATTENTE').length;

  const onglets = [
    { id: 'stats', label: "Vue d'ensemble" },
    { id: 'produits', label: 'Mes produits' },
    { id: 'commandes', label: 'Commandes reçues', badge: aTraiter },
  ];

  return (
    <div style={s.page}>
      <style>{`
        .dv-onglet:focus-visible, .dv-btn:focus-visible {
          outline: 2px solid #3730A3; outline-offset: 2px;
        }
      `}</style>

      <h2 style={s.titre}>{user.prenom ? `Bonjour ${user.prenom}` : 'Espace vendeur'}</h2>
      <p style={s.sousTitre}>Voici l'état de votre boutique.</p>

      <nav style={s.onglets}>
        {onglets.map(o => (
          <button
            key={o.id}
            className="dv-onglet"
            onClick={() => setOnglet(o.id)}
            style={{ ...s.onglet, ...(onglet === o.id ? s.ongletActif : {}) }}
          >
            {o.label}
            {o.badge > 0 && <span style={s.badge}>{o.badge}</span>}
          </button>
        ))}
      </nav>

      {/* VUE D'ENSEMBLE */}
      {onglet === 'stats' && !stats && <p style={s.label}>Chargement...</p>}

      {onglet === 'stats' && stats && (
        <>
          <div style={{
            ...s.panneau, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            gap: 16, flexWrap: 'wrap', borderLeft: `4px solid ${aTraiter > 0 ? '#10B981' : '#cbd5e1'}`,
          }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, color: '#1e1b4b' }}>
                {aTraiter > 0
                  ? `${aTraiter} article${aTraiter > 1 ? 's' : ''} à préparer`
                  : 'Rien à préparer pour le moment'}
              </div>
              <div style={s.label}>
                {aTraiter > 0
                  ? 'Ces commandes attendent votre confirmation.'
                  : 'Les nouvelles commandes apparaîtront ici.'}
              </div>
            </div>
            {aTraiter > 0 && (
              <button className="dv-btn" style={s.btn} onClick={() => setOnglet('commandes')}>
                Voir les commandes
              </button>
            )}
          </div>

          <div style={{ ...s.panneau, ...s.chiffres }}>
            <div style={{ ...s.chiffre, ...s.chiffrePremier }}>
              <div style={s.valeurGrande}>{fcfa(stats.chiffreAffaires)} FCFA</div>
              <div style={s.label}>Chiffre d'affaires</div>
            </div>
            <div style={s.chiffre}>
              <div style={s.valeur}>{stats.nombreVentes}</div>
              <div style={s.label}>Articles vendus</div>
            </div>
            <div style={s.chiffre}>
              <div style={s.valeur}>{stats.nombreProduits}</div>
              <div style={s.label}>Produits en vente</div>
            </div>
          </div>

          <GraphiqueVentes lignes={lignes} />

          <div style={s.panneau}>
            <div style={{ fontWeight: 700, color: '#1e1b4b', marginBottom: 4 }}>Dernières commandes</div>
            {lignes.length === 0 ? (
              <p style={s.label}>Aucune commande pour l'instant.</p>
            ) : lignes.slice(0, 5).map(l => {
              const [fond, texte] = couleurStatut(l.statut);
              return (
                <div key={l.ligneId} style={s.ligne}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{l.nomProduit} × {l.quantite}</div>
                    <div style={s.label}>
                      {l.client}, {new Date(l.dateCommande).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontWeight: 700 }}>{fcfa(l.prixTotal)} FCFA</span>
                    <span style={{ ...s.pastille, background: fond, color: texte }}>
                      {LIBELLES[l.statut] || l.statut}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* MES PRODUITS */}
      {onglet === 'produits' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <button type="button" className="dv-btn" style={s.btnAjout} onClick={() => setAjoutOuvert(true)}>
              <Plus size={18} /> Ajouter un produit
            </button>
          </div>

          {produits.length === 0 ? (
            <div style={s.panneau}>
              <p style={{ ...s.label, margin: 0 }}>
                Vous n'avez pas encore de produit. Ajoutez le premier pour qu'il apparaisse dans la boutique.
              </p>
            </div>
          ) : produits.map(p => {
            const epuise = p.stock < 1;
            const faible = !epuise && p.stock <= 5;
            return (
              <div key={p.id} style={{
                ...s.panneau, marginBottom: 12, padding: 14, display: 'flex',
                alignItems: 'center', gap: 14, flexWrap: 'wrap',
              }}>
                <Miniature produit={p} />
                <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: '#1e1b4b' }}>{nomDuProduit(p)}</div>
                  <div style={s.label}>{fcfa(p.prix)} FCFA</div>
                </div>
                <div style={{
                  fontWeight: 600, fontSize: 14,
                  color: epuise ? '#b91c1c' : faible ? '#b45309' : '#475569',
                }}>
                  {epuise ? 'Épuisé' : faible ? `Stock faible : ${p.stock}` : `Stock : ${p.stock}`}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => modifier(p)} title="Modifier" aria-label="Modifier"
                    style={{ ...s.btnIcone, background: '#e0e7ff', color: '#3730A3' }}>
                    <Edit size={16} />
                  </button>
                  <button onClick={() => supprimer(p.id)} title="Supprimer" aria-label="Supprimer"
                    style={{ ...s.btnIcone, background: '#fee2e2', color: '#b91c1c' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* COMMANDES REÇUES */}
      {onglet === 'commandes' && (
        lignes.length === 0 ? (
          <div style={s.panneau}>
            <p style={{ ...s.label, margin: 0 }}>Aucune commande reçue pour l'instant.</p>
          </div>
        ) : lignes.map(l => {
          const [fond, texte] = couleurStatut(l.statut);
          return (
            <div key={l.ligneId} style={{
              ...s.panneau, marginBottom: 12, display: 'flex', flexWrap: 'wrap',
              justifyContent: 'space-between', alignItems: 'center', gap: 14,
            }}>
              <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: '#1e1b4b' }}>{l.nomProduit} × {l.quantite}</div>
                <div style={s.label}>
                  Commande n°{l.commandeId} du {new Date(l.dateCommande).toLocaleDateString('fr-FR')}
                </div>
                <div style={s.label}>{l.client}, {l.telClient}</div>
                <div style={{ ...s.label, overflowWrap: 'anywhere' }}>Livraison : {l.adresseLivraison}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ fontWeight: 700 }}>{fcfa(l.prixTotal)} FCFA</span>
                <select
                  value={l.statut}
                  onChange={e => changerStatut(l.ligneId, e.target.value)}
                  aria-label="Statut de la commande"
                  style={{
                    background: fond, color: texte, border: 'none', borderRadius: 999,
                    padding: '7px 12px', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                  }}
                >
                  {STATUTS.map(st => (
                    <option key={st} value={st}>{LIBELLES[st]}</option>
                  ))}
                </select>
              </div>
            </div>
          );
        })
      )}

      <AddProduct
        user={user}
        isOpen={ajoutOuvert}
        onClose={() => setAjoutOuvert(false)}
        onRefresh={() => {
          charger();
          if (rafraichirProduits) rafraichirProduits(); // met aussi à jour la page d'accueil
        }}
      />
    </div>
  );
}

export default DashboardVendeur;