import React, { useState } from 'react';
import axios from 'axios';

function AddCategorie({ user }) {
  // 1. Initialisation du state (tout en minuscule)
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // 3. Envoi en JSON (plus simple pour les catégories)
    axios.post("http://localhost:9090/api/categorie/creer", formData)
      .then(() => {
        alert("Catégorie ajoutée avec succès !");
        setFormData({ nom: '', description: '' });
      })
      .catch(err => {
        console.error("Erreur lors de l'ajout :", err);
        alert("Erreur lors de l'ajout.");
      });
  };


  // 4. Protection (on vérifie si user existe ET si il est ADMIN)
  //if (!user || user.role !== 'ADMIN') {
   // return <p style={{ padding: 20, color: 'red' }}>Accès refusé. Seuls les administrateurs peuvent accéder à cette page.</p>;
 // }

  return (
    <div style={styles.container}>
      <h2 style={{ color: '#002d72' }}>Ajouter une nouvelle catégorie</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <label>Nom de la catégorie</label>
        <input
          name="nom"
          value={formData.nom}
          placeholder="Ex: Électronique"
          onChange={handleChange}
          style={styles.input}
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          placeholder="Description de la catégorie..."
          onChange={handleChange}
          style={styles.input}
          rows="4"
        />

        <button type="submit" style={styles.button}>
          Enregistrer la catégorie
        </button>
      </form>
    </div>
  );
}

 const styles = {
    container: { padding: '20px', maxWidth: '500px', margin: 'auto' },
    form: { display: 'flex', flexDirection: 'column', gap: '10px', background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    input: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
    button: { padding: '10px', backgroundColor: '#002d72', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px' }
  };

export default AddCategorie;