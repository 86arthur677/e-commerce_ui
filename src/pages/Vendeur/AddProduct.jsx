import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AddProduct({ user }) {
  const [categories, setCategories] = useState([]);
  const [apercu, setApercu] = useState(null);

  const [formData, setFormData] = useState({
    Nom: '',
    description: '',
    prix: 0,
    stock: 0,
    date: '',
    categorieId: '',
  });

  // Chargement des catégories depuis le backend
  useEffect(() => {
    axios.get("http://localhost:9090/api/categorie")
      .then(res => setCategories(res.data))
      .catch(err => console.error("Erreur lors de la récupération des catégories:", err));
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formulaire = e.target;

    const fichier = formulaire.elements.image.files[0];
    if (!fichier) {
      alert("Veuillez choisir une photo du produit.");
      return;
    }

    const data = new FormData();
    data.append("Nom", formData.Nom);
    data.append("description", formData.description);
    data.append("prix", formData.prix);
    data.append("stock", formData.stock);
    data.append("date", formData.date);
    data.append("categorieId", formData.categorieId);
    data.append("vendeurId", user.vendeurId);      // <-- ajouté
    data.append("image", fichier);

    axios.post("http://localhost:9090/api/produits", data)
      .then(() => {
        alert("Produit ajouté avec succès !");
        // On vide le formulaire pour pouvoir en ajouter un autre
        formulaire.reset();
        setApercu(null);
        setFormData({ Nom: '', description: '', prix: 0, stock: 0, date: '', categorieId: '' });
      })
      .catch(err => {
        console.error("Erreur lors de l'ajout :", err);
        alert(err.response?.data?.message || "Erreur lors de l'ajout.");
      });
  };

  const styles = {
    container: { padding: '20px', maxWidth: '500px', margin: 'auto' },
    form: { display: 'flex', flexDirection: 'column', gap: '10px' },
    input: { padding: '8px', borderRadius: '4px', border: '1px solid #ccc' },
    button: { padding: '10px', backgroundColor: '#10B981', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }
  };

  // Garde-fou : placé APRÈS tous les hooks (useState, useEffect)
  if (!user?.vendeurId || user.statutVendeur !== 'VALIDE') {
    return <p style={{ padding: 20 }}>Seuls les vendeurs validés peuvent ajouter des produits.</p>;
  }

  return (
    <div style={styles.container}>
      <h2>Ajouter un nouveau Produit</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <input name="Nom" placeholder="Nom du produit" onChange={handleChange} style={styles.input} required />

        <select
          name="categorieId"
          onChange={handleChange}
          style={styles.input}
          required
          value={formData.categorieId}
        >
          <option value="">-- Sélectionner une catégorie --</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.nom}</option>
          ))}
        </select>

        <textarea name="description" placeholder="Description" onChange={handleChange} style={styles.input} />
        <input name="prix" type="number" placeholder="Prix" onChange={handleChange} style={styles.input} required />
        <input name="stock" type="number" placeholder="Stock" onChange={handleChange} style={styles.input} required />

        <label>Image :</label>
        <input
          type="file" name="image" accept="image/png, image/jpeg, image/webp"
          style={styles.input}
          onChange={(e) => {
            const f = e.target.files[0];
            setApercu(f ? URL.createObjectURL(f) : null);
          }}
        />
        {apercu && (
          <img src={apercu} alt="Aperçu"
            style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }} />
        )}

        <label>Date :</label>
        <input name="date" type="date" onChange={handleChange} style={styles.input} required />

        <button type="submit" style={styles.button}>Enregistrer le produit</button>
      </form>
    </div>
  );
}

const styles = {
  container: { maxWidth: '400px', margin: '20px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  input: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
  button: { padding: '10px', backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }
};

export default AddProduct;