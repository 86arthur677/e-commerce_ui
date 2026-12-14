import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

const API = 'http://localhost:9090';

const ETAPES = ['EN_ATTENTE', 'EN_PREPARATION', 'EXPEDIEE', 'LIVREE'];

const LIBELLES = {
  EN_ATTENTE: 'En attente',
  EN_PREPARATION: 'En préparation',
  EXPEDIEE: 'Expédiée',
  LIVREE: 'Livrée',
  EN_COURS: 'En cours',
  ANNULEE: 'Annulée',
};

// [fond, texte] de la pastille du statut global
const COULEURS = {
  EN_ATTENTE: ['#fef3c7', '#92400e'],
  EN_COURS: ['#e0e7ff', '#3730a3'],
  LIVREE: ['#d1fae5', '#065f46'],
  ANNULEE: ['#fee2e2', '#991b1b'],
};

const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR');


// Suivi d'un article en quatre étapes (ou pastille rouge s'il est annulé)
function Suivi({ statut }) {
  if (statut === 'ANNULEE') {
    return (
      <span style={{ ...s.pastille, background: '#fee2e2', color: '#991b1b', marginTop: 12 }}>
        Article annulé
      </span>
    );
  }

  const actuel = Math.max(0, ETAPES.indexOf(statut));
  const livre = statut === 'LIVREE';

  return (
    <ol style={s.suivi} aria-label={`Étape actuelle : ${LIBELLES[statut] || statut}`}>
      {ETAPES.map((etape, i) => {
        const termine = i < actuel || (livre && i === actuel);
        const enCours = i === actuel && !livre;
        return (
          <li key={etape} style={s.etape}>
            {i > 0 && (
              <span style={{ ...s.segment, background: i <= actuel ? '#10B981' : '#e2e8f0' }} />
            )}
            <span style={{
              ...s.rond,
              background: termine ? '#10B981' : '#fff',
              border: `2px solid ${termine ? '#10B981' : enCours ? '#3730A3' : '#cbd5e1'}`,
              boxShadow: enCours ? '0 0 0 4px rgba(55, 48, 163, 0.15)' : 'none',
            }}>
              {termine && <Check size={13} color="#fff" strokeWidth={3} />}
              {enCours && <span style={s.point} />}
            </span>
            <span style={{
              ...s.etapeLabel,
              color: enCours ? '#3730A3' : termine ? '#065f46' : '#94a3b8',
              fontWeight: enCours ? 700 : 500,
            }}>
              {LIBELLES[etape]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function MesCommandes({ user }) {
  const notifier = useNotification();
  const [commandes, setCommandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  const charger = () => {
    if (!user?.id) return;
    axios.get(`${API}/api/commandes/user/${user.id}`)
      .then(res => {
        setCommandes(res.data);
        setErreur(false);
      })
      .catch(err => {
        console.error(err);
        setErreur(true);
      })
      .finally(() => setChargement(false));
  };

  useEffect(charger, [user]);

  const annuler = async (ligneId) => {
    if (!window.confirm('Annuler cet article ? Il sera retiré de votre commande.')) return;
    try {
      await axios.put(`${API}/api/commandes/lignes/${ligneId}/annuler`, null, {
        params: { userId: user.id },
      });
      notifier('Article annulé.', 'succes');
      charger();
    } catch (err) {
      notifier(err.response?.data?.message || "Impossible d'annuler cet article.", 'erreur');
    }
  };

  if (chargement) return <p style={{ ...s.label, padding: 20 }}>Chargement...</p>;

  if (erreur) {
    return <p style={{ ...s.label, padding: 20 }}>Impossible de charger vos commandes pour le moment.</p>;
  }

  if (commandes.length === 0) {
    return (
      <div style={s.page}>
        <h2 style={s.titre}>Mes commandes</h2>
        <div style={s.panneau}>
          <p style={{ ...s.label, margin: '0 0 14px' }}>Vous n'avez pas encore passé de commande.</p>
          <Link to="/" style={s.btn}>Découvrir les produits</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <h2 style={s.titre}>Mes commandes</h2>
      <p style={s.sousTitre}>Suivez l'avancement de chacun de vos articles.</p>

      {commandes.map(c => {
        const [fond, texte] = COULEURS[c.statutGlobal] || ['#f1f5f9', '#475569'];
        return (
          <div key={c.id} style={s.panneau}>
            <div style={s.entete}>
              <div>
                <div style={{ fontWeight: 800, color: '#1e1b4b', fontSize: 17 }}>Commande n°{c.id}</div>
                <div style={s.label}>
                  Passée le {new Date(c.dateCommande).toLocaleDateString('fr-FR')}
                </div>
                <div style={s.label}>Livraison : {c.adresseLivraison}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, fontSize: 18, color: '#3730A3' }}>
                  {fcfa(c.montantTotal)} FCFA
                </div>
                <span style={{ ...s.pastille, background: fond, color: texte, marginTop: 6 }}>
                  {LIBELLES[c.statutGlobal] || c.statutGlobal}
                </span>
              </div>
            </div>

            {(c.lignes || []).map(l => (
              <div key={l.ligneId} style={s.article}>
                <div style={s.articleHaut}>
                  <span style={{ fontWeight: 600 }}>{l.nomProduit} × {l.quantite}</span>
                  <span style={{ fontWeight: 600 }}>{fcfa(l.prixTotal)} FCFA</span>
                </div>

                <Suivi statut={l.statut} />

                {l.statut === 'EN_ATTENTE' && (
                  <button type="button" style={s.btnAnnuler} onClick={() => annuler(l.ligneId)}>
                    Annuler cet article
                  </button>
                )}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}


const s = {
  page: { maxWidth: 800, margin: '0 auto', padding: '8px 0 40px' },
  titre: { fontSize: 26, fontWeight: 800, color: '#1e1b4b', margin: '0 0 4px' },
  sousTitre: { color: '#64748b', margin: '0 0 24px', fontSize: 15 },
  panneau: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, marginBottom: 16 },
  entete: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' },
  label: { color: '#64748b', fontSize: 14, marginTop: 2 },
  pastille: { fontSize: 12, fontWeight: 700, borderRadius: 999, padding: '3px 10px', whiteSpace: 'nowrap', display: 'inline-block' },
  article: { borderTop: '1px solid #f1f5f9', paddingTop: 14, marginTop: 14 },
  articleHaut: { display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' },

  suivi: { display: 'flex', listStyle: 'none', margin: '16px 0 0', padding: 0 },
  etape: { flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 },
  segment: { position: 'absolute', top: 10, right: '50%', width: '100%', height: 3, zIndex: 0 },
  rond: {
    position: 'relative', zIndex: 1, width: 24, height: 24, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
  },
  point: { width: 8, height: 8, borderRadius: '50%', background: '#3730A3' },
  etapeLabel: { fontSize: 12, textAlign: 'center', lineHeight: 1.25 },

  btnAnnuler: {
    background: 'none', border: 'none', color: '#b91c1c', fontWeight: 600, fontSize: 13,
    cursor: 'pointer', padding: 0, marginTop: 12, textDecoration: 'underline',
  },
  btn: {
    display: 'inline-block', background: '#3730A3', color: '#fff', borderRadius: 8,
    padding: '10px 18px', fontWeight: 700, textDecoration: 'none',
  },
};

export default MesCommandes;