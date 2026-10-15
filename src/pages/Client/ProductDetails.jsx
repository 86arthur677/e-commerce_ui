import React from 'react';

// Construit l'adresse complète de l'image, même si le backend ne renvoie que le nom du fichier
const getImage = (p) => {
  const img = p.image || p.imageUrl || p.photo;
  if (!img) return null;
  if (img.startsWith('http')) return img;
  const chemin = img.includes('/') ? img : `uploads/${img}`;
  return `${API}/${chemin.replace(/^\/+/, '')}`;
};

function ProductDetails({ produit, onClose }) {
  if (!produit) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2>Détails du produit : {produit.Nom}</h2>
        <hr />
           {/* AFFICHAGE DE L'IMAGE */}
                {produit.image ? (
                  <img
                    src={produit.image}
                    alt={produit.Nom}
                    style={{ width: '100%', maxHeight: '200px', objectFit: 'contain', marginBottom: '15px' }}
                  />
                ) : (
                  <p style={{ color: 'grey' }}>Aucune image disponible</p>
                )}
        <p><strong>ID :</strong> {produit.id}</p>
        <p><strong>Description :</strong> {produit.description}</p>
        <p><strong>Prix :</strong> {produit.prix} FCFA</p>
        <p><strong>Stock :</strong> {produit.stock} </p>
        <p><strong>Catégorie :</strong> {produit.categorie?.nom}</p>
        <p><strong>Date d'ajout :</strong> {produit.date ? new Date(produit.date).toLocaleDateString() : 'Non précisée'}</p>
        <hr />
        <button onClick={onClose} style={styles.button}>Fermer</button>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modal: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '500px', lineHeight: '1.6' },
  button: { padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }
};

export default ProductDetails;