import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Plus, X } from 'lucide-react';

const API_URL = "http://localhost:9090/api/categorie";

function AddCategorie({ user }) {
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false); // État pour la Modal
  const [formData, setFormData] = useState({ nom: '', description: '' });

  const chargerCategories = () => {
    axios.get(API_URL)
      .then(res => setCategories(res.data))
      .catch(err => console.error("Erreur chargement :", err));
  };

  useEffect(() => {
    chargerCategories();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post(`${API_URL}/creer`, formData)
      .then(() => {
        alert("Catégorie ajoutée !");
        setFormData({ nom: '', description: '' });
        setIsModalOpen(false); // Fermer la modal
        chargerCategories();
      })
      .catch(err => alert("Erreur lors de l'ajout."));
  };

  const supprimer = (id) => {
    if (window.confirm("Supprimer cette catégorie ?")) {
      axios.delete(`${API_URL}/${id}`).then(() => {
        alert("Catégorie supprimée.");
        chargerCategories();
      });
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={{ color: '#3730A3', margin: 0 }}>Gestion des catégories</h2>
        <button onClick={() => setIsModalOpen(true)} style={styles.btnOpenModal}>
          <Plus size={18} /> Ajouter une catégorie
        </button>
      </div>

      {/* LA MODAL */}
      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0 }}>Nouvelle catégorie</h3>
              <button onClick={() => setIsModalOpen(false)} style={styles.btnClose}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <label style={styles.label}>Nom de la catégorie</label>
              <input
                name="nom"
                value={formData.nom}
                placeholder="Ex: Électronique"
                onChange={(e) => setFormData({...formData, nom: e.target.value})}
                style={styles.input}
                required
              />

              <label style={styles.label}>Description (optionnel)</label>
              <textarea
                name="description"
                value={formData.description}
                placeholder="Décrivez cette catégorie..."
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                style={styles.input}
                rows="3"
              />

              <button type="submit" style={styles.btnSubmit}>Enregistrer</button>
            </form>
          </div>
        </div>
      )}

      {/* LISTE DES CATÉGORIES (TABLEAU) */}
      <div style={styles.tableCard}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHead}>
              <th style={styles.th}>Nom</th>
              <th style={styles.th}>Description</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} style={styles.tr}>
                <td style={styles.td}><strong>{cat.nom}</strong></td>
                <td style={styles.td}>{cat.description || '-'}</td>
                <td style={styles.td}>
                  <button onClick={() => supprimer(cat.id)} style={styles.btnDel}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '20px', maxWidth: '1000px', margin: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },

  btnOpenModal: {
    display: 'flex', alignItems: 'center', gap: '8px',
    backgroundColor: '#3730A3', color: 'white', border: 'none',
    padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
  },

  /* STYLES DE LA MODAL */
  modalOverlay: {
    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
    justifyContent: 'center', alignItems: 'center', zIndex: 2000
  },
  modalContent: {
    backgroundColor: 'white', padding: '25px', borderRadius: '12px',
    width: '100%', maxWidth: '450px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
  },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  btnClose: { background: 'none', border: 'none', cursor: 'pointer', color: '#666' },

  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  label: { fontSize: '13px', fontWeight: 'bold', color: '#64748b' },
  input: { padding: '12px', borderRadius: '6px', border: '1px solid #e2e8f0', outline: 'none' },
  btnSubmit: {
    padding: '12px', backgroundColor: '#3730A3', color: 'white',
    border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer'
  },

  /* STYLES DU TABLEAU */
  tableCard: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHead: { backgroundColor: '#f8fafc', textAlign: 'left' },
  th: { padding: '15px', color: '#64748b', fontSize: '13px' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '15px', fontSize: '14px' },
  btnDel: { backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer' }
};

export default AddCategorie;