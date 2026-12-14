import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Upload } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

const API = 'http://localhost:9090';

// Date du jour au format AAAA-MM-JJ, à l'heure locale
const aujourdhui = () => new Date().toLocaleDateString('en-CA');

const formVide = () => ({
  Nom: '',
  description: '',
  prix: '',
  stock: '',
  date: aujourdhui(),
  categorieId: '',
});

function AddProduct({ user, isOpen, onClose, onRefresh }) {
  const notifier = useNotification();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(formVide());
  const [fichier, setFichier] = useState(null);
  const [apercu, setApercu] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  // À chaque ouverture : formulaire vierge et catégories à jour
  useEffect(() => {
    if (!isOpen) return;
    setFormData(formVide());
    setFichier(null);
    axios.get(`${API}/api/categorie`)
      .then(res => setCategories(res.data))
      .catch(err => console.error('Erreur catégories :', err));
  }, [isOpen]);

  // Aperçu de la photo choisie (libéré quand on en change ou qu'on ferme)
  useEffect(() => {
    if (!fichier) {
      setApercu(null);
      return;
    }
    const url = URL.createObjectURL(fichier);
    setApercu(url);
    return () => URL.revokeObjectURL(url);
  }, [fichier]);

  // La touche Échap ferme la fenêtre
  useEffect(() => {
    if (!isOpen) return;
    const surTouche = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [isOpen, onClose]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (envoi) return;

    if (!fichier) {
      notifier('Veuillez choisir une photo.', 'erreur');
      return;
    }

    const data = new FormData();
    data.append('Nom', formData.Nom);
    data.append('description', formData.description);
    data.append('prix', formData.prix);
    data.append('stock', formData.stock);
    data.append('date', formData.date);
    data.append('categorieId', formData.categorieId);
    data.append('vendeurId', user.vendeurId);
    data.append('image', fichier);

    setEnvoi(true);
    axios.post(`${API}/api/produits`, data)
      .then(() => {
        notifier('Produit ajouté.', 'succes');
        if (onRefresh) onRefresh();
        onClose();
      })
      .catch(err => {
        console.error("Erreur lors de l'ajout :", err);
        notifier(err.response?.data?.message || "Impossible d'ajouter le produit.", 'erreur');
      })
      .finally(() => setEnvoi(false));
  };

  // Un clic sur le fond sombre (et pas dans la fenêtre) ferme la modale
  const clicFond = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Fenêtre fermée : on n'affiche rien (tous les hooks sont déjà appelés au-dessus)
  if (!isOpen) return null;

  // Seuls les vendeurs validés peuvent ajouter un produit
  if (!user?.vendeurId || user.statutVendeur !== 'VALIDE') {
    return (
      <div style={styles.overlay} onMouseDown={clicFond}>
        <div style={styles.modal} role="dialog" aria-modal="true">
          <div style={styles.modalHeader}>
            <h2 style={styles.titre}>Nouveau produit</h2>
            <button type="button" onClick={onClose} style={styles.btnFermer} aria-label="Fermer">
              <X size={22} />
            </button>
          </div>
          <p style={{ padding: 20, margin: 0, textAlign: 'center', color: '#475569' }}>
            Seuls les vendeurs validés peuvent ajouter des produits.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.overlay} onMouseDown={clicFond}>
      <style>{`
        .ap-upload:focus-within { outline: 2px solid #3730A3; outline-offset: 2px; }
        .ap-input:focus { border-color: #3730A3; box-shadow: 0 0 0 3px rgba(55,48,163,0.15); }
      `}</style>

      <div style={styles.modal} role="dialog" aria-modal="true" aria-labelledby="ap-titre">
        <div style={styles.modalHeader}>
          <h2 id="ap-titre" style={styles.titre}>Nouveau produit</h2>
          <button type="button" onClick={onClose} style={styles.btnFermer} aria-label="Fermer">
            <X size={22} />
          </button>
        </div>

        <div style={styles.modalBody}>
          <form onSubmit={handleSubmit} style={styles.form}>

            <label htmlFor="ap-nom" style={styles.label}>Nom du produit</label>
            <input
              id="ap-nom" name="Nom" className="ap-input" autoFocus
              placeholder="Ex : Pagne wax 6 yards"
              value={formData.Nom} onChange={handleChange} style={styles.input} required
            />

            <label htmlFor="ap-categorie" style={styles.label}>Catégorie</label>
            <select
              id="ap-categorie" name="categorieId" className="ap-input"
              value={formData.categorieId} onChange={handleChange} style={styles.input} required
            >
              <option value="">Choisir une catégorie</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.nom}</option>
              ))}
            </select>

            <label htmlFor="ap-description" style={styles.label}>Description</label>
            <textarea
              id="ap-description" name="description" className="ap-input" rows="3"
              placeholder="Décrivez le produit : matière, taille, état..."
              value={formData.description} onChange={handleChange} style={styles.input}
            />

            <div style={{ display: 'flex', gap: 12 }}>
              <div style={styles.moitie}>
                <label htmlFor="ap-prix" style={styles.label}>Prix (FCFA)</label>
                <input
                  id="ap-prix" name="prix" type="number" min="0" className="ap-input"
                  value={formData.prix} onChange={handleChange} style={styles.input} required
                />
              </div>
              <div style={styles.moitie}>
                <label htmlFor="ap-stock" style={styles.label}>Stock</label>
                <input
                  id="ap-stock" name="stock" type="number" min="0" className="ap-input"
                  value={formData.stock} onChange={handleChange} style={styles.input} required
                />
              </div>
            </div>

            <span style={styles.label}>Photo du produit</span>
            <label className="ap-upload" style={styles.uploadArea}>
              <input
                type="file" name="image" accept="image/*" style={styles.fichierCache}
                onChange={(e) => setFichier(e.target.files[0] || null)}
              />
              {apercu ? (
                <>
                  <img src={apercu} alt="Aperçu du produit" style={styles.preview} />
                  <span style={styles.aide}>Cliquez pour changer la photo</span>
                </>
              ) : (
                <>
                  <Upload size={22} color="#3730A3" />
                  <span style={styles.aide}>Choisir une photo</span>
                </>
              )}
            </label>

            <label htmlFor="ap-date" style={styles.label}>Date de mise en vente</label>
            <input
              id="ap-date" name="date" type="date" className="ap-input"
              value={formData.date} onChange={handleChange} style={styles.input} required
            />

            <button
              type="submit" disabled={envoi}
              style={{ ...styles.btnSubmit, opacity: envoi ? 0.7 : 1, cursor: envoi ? 'wait' : 'pointer' }}
            >
              {envoi ? 'Enregistrement...' : 'Enregistrer le produit'}
            </button>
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
    backgroundColor: '#fff', borderRadius: 14, width: '100%', maxWidth: 500,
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

  uploadArea: {
    position: 'relative', border: '2px dashed #cbd5e1', borderRadius: 10, padding: 14,
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer',
  },
  fichierCache: { position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' },
  preview: { width: '100%', maxHeight: 150, objectFit: 'contain', borderRadius: 6 },
  aide: { fontSize: 13, color: '#475569' },

  btnSubmit: {
    padding: 14, backgroundColor: '#10B981', color: '#fff', border: 'none',
    borderRadius: 10, fontWeight: 700, fontSize: 15, marginTop: 14,
  },
};

export default AddProduct;