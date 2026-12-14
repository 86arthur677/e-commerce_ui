import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

const API = 'http://localhost:9090';

// Ce composant n'a pas de prop isOpen : le parent (App) ne l'affiche que lorsqu'un
// produit est à modifier ({produitAModifier && <UpdateProduct ... />}).
function UpdateProduct({ produitInitial, onCancel, onUpdateSuccess }) {
  const notifier = useNotification();
  const [formData, setFormData] = useState(produitInitial);
  const [envoi, setEnvoi] = useState(false);

  // Remplit le formulaire si on passe à un autre produit
  useEffect(() => {
    setFormData(produitInitial);
  }, [produitInitial]);

  // La touche Échap ferme la fenêtre
  useEffect(() => {
    const surTouche = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [onCancel]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (envoi) return;

    setEnvoi(true);
    // On renvoie le produit complet (catégorie, date, image...) avec les champs modifiés
    axios.put(`${API}/api/produits/${produitInitial.id}`, {
      ...formData,
      prix: Number(formData.prix),
      stock: Number(formData.stock),
    })
      .then(() => {
        notifier('Produit mis à jour.', 'succes');
        onUpdateSuccess(); // ferme la fenêtre et recharge la liste
      })
      .catch(err => {
        console.error('Erreur lors de la modification :', err);
        notifier(err.response?.data?.message || 'Impossible de modifier le produit.', 'erreur');
      })
      .finally(() => setEnvoi(false));
  };

  // Un clic sur le fond sombre (et pas dans la fenêtre) ferme la modale
  const clicFond = (e) => {
    if (e.target === e.currentTarget) onCancel();
  };

  if (!formData) return null;

  return (
    <div style={styles.overlay} onMouseDown={clicFond}>
      <style>{`
        .up-input:focus { border-color: #3730A3; box-shadow: 0 0 0 3px rgba(55,48,163,0.15); }
      `}</style>

      <div style={styles.modal} role="dialog" aria-modal="true" aria-labelledby="up-titre">
        <div style={styles.modalHeader}>
          <h2 id="up-titre" style={styles.titre}>Modifier le produit</h2>
          <button type="button" onClick={onCancel} style={styles.btnFermer} aria-label="Fermer">
            <X size={22} />
          </button>
        </div>

        <div style={styles.modalBody}>
          <form onSubmit={handleSubmit} style={styles.form}>

            <label htmlFor="up-nom" style={styles.label}>Nom du produit</label>
            <input
              id="up-nom" name="nom" className="up-input" autoFocus
              value={formData.nom || ''} onChange={handleChange}
              style={styles.input} required
            />

            <label htmlFor="up-description" style={styles.label}>Description</label>
            <textarea
              id="up-description" name="description" className="up-input" rows="3"
              value={formData.description || ''} onChange={handleChange} style={styles.input}
            />

            <div style={{ display: 'flex', gap: 12 }}>
              <div style={styles.moitie}>
                <label htmlFor="up-prix" style={styles.label}>Prix (FCFA)</label>
                <input
                  id="up-prix" name="prix" type="number" min="0" className="up-input"
                  value={formData.prix ?? ''} onChange={handleChange} style={styles.input} required
                />
              </div>
              <div style={styles.moitie}>
                <label htmlFor="up-stock" style={styles.label}>Stock</label>
                <input
                  id="up-stock" name="stock" type="number" min="0" className="up-input"
                  value={formData.stock ?? ''} onChange={handleChange} style={styles.input} required
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button
                type="submit" disabled={envoi}
                style={{ ...styles.btnSave, opacity: envoi ? 0.7 : 1, cursor: envoi ? 'wait' : 'pointer' }}
              >
                {envoi ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
              <button type="button" onClick={onCancel} style={styles.btnCancel}>
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.55)', display: 'flex',
    justifyContent: 'center', alignItems: 'center', zIndex: 1500, padding: 12, boxSizing: 'border-box',
  },
  modal: {
    backgroundColor: '#fff', borderRadius: 14, width: '100%', maxWidth: 480,
    maxHeight: '92vh', display: 'flex', flexDirection: 'column',
    boxShadow: '0 20px 40px rgba(15, 23, 42, 0.25)',
  },
  modalHeader: {
    padding: '18px 20px', borderBottom: '1px solid #e2e8f0',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  titre: { margin: 0, fontSize: 20, fontWeight: 800, color: '#1e1b4b' },
  btnFermer: {
    background: 'none', border: 'none', cursor: 'pointer', color: '#64748b',
    display: 'flex', padding: 4, borderRadius: 6,
  },
  modalBody: { padding: 20, overflowY: 'auto' },

  form: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, fontWeight: 700, color: '#475569', marginTop: 8 },
  input: {
    padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', outline: 'none',
    fontSize: 14, fontFamily: 'inherit', width: '100%', boxSizing: 'border-box',
  },
  moitie: { flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 },

  btnSave: {
    flex: 1, padding: 13, backgroundColor: '#10B981', color: '#fff', border: 'none',
    borderRadius: 10, fontWeight: 700, fontSize: 15,
  },
  btnCancel: {
    padding: '13px 18px', backgroundColor: '#fff', color: '#475569', border: '1px solid #cbd5e1',
    borderRadius: 10, fontWeight: 600, fontSize: 15, cursor: 'pointer',
  },
};

export default UpdateProduct;