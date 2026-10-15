import React, { useState, useEffect } from 'react';
import axios from 'axios';

function UpdateProduct({ produitInitial, onCancel, onUpdateSuccess }) {
  const [formData, setFormData] = useState(produitInitial);

  // Met à jour le formulaire si on change de produit à modifier
  useEffect(() => {
    setFormData(produitInitial);
  }, [produitInitial]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // On appelle l'URL de modification : /api/produits/{id}
    axios.put(`http://localhost:9090/api/produits/${produitInitial.id}`, formData)
      .then(res => {
        alert("Produit mis à jour !");
        onUpdateSuccess(); // Rafraîchir la liste
      })
      .catch(err => console.error(err));
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2>Modifier le produit</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input name="Nom" value={formData.Nom} onChange={handleChange} style={styles.input} placeholder="Nom" />
          <textarea name="description" value={formData.description} onChange={handleChange} style={styles.input} placeholder="Description" />
          <input name="prix" type="number" value={formData.prix} onChange={handleChange} style={styles.input} placeholder="Prix" />
          <input name="stock" type="number" value={formData.stock} onChange={handleChange} style={styles.input} placeholder="Stock" />

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" style={styles.btnSave}>Enregistrer</button>
            <button type="button" onClick={onCancel} style={styles.btnCancel}>Annuler</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: 'white', padding: '20px', borderRadius: '10px', width: '400px' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  input: { padding: '10px', borderRadius: '5px', border: '1px solid #ccc' },
  btnSave: { padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', cursor: 'pointer' },
  btnCancel: { padding: '10px', backgroundColor: '#6c757d', color: 'white', border: 'none', cursor: 'pointer' }
};

export default UpdateProduct;