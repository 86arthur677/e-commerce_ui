import React, { useState } from 'react';
import { ShoppingCart } from 'lucide-react';

const API = 'http://localhost:9090';

// Construit l'adresse complète de l'image, même si le backend ne renvoie que le nom du fichier
const getImage = (p) => {
  const img = p.image || p.imageUrl || p.photo;
  if (!img) return null;
  if (img.startsWith('http')) return img;
  const chemin = img.includes('/') ? img : `uploads/${img}`;
  return `${API}/${chemin.replace(/^\/+/, '')}`;
};

function ProductCard({ produit, onAddToCart, onShowDetails }) {
  const [erreurImage, setErreurImage] = useState(false);
  const src = getImage(produit);
  const nom = produit.Nom || produit.nom;

  return (
    <div style={styles.card}>
      {src && !erreurImage ? (
        <img
          src={src}
          alt={nom}
          onError={() => setErreurImage(true)}
          style={styles.image}
        />
      ) : (
        <div style={styles.imageVide}>{(nom || '?').charAt(0).toUpperCase()}</div>
      )}
      <h3 style={styles.nom}>{nom}</h3>
      {produit.description && <p style={styles.description}>{produit.description}</p>}
      <p style={styles.prix}>{Number(produit.prix).toLocaleString('fr-FR')} FCFA</p>

      <div style={styles.actions}>
        {onShowDetails && (
          <button onClick={() => onShowDetails(produit)} style={styles.btnDetails}>
            Détails
          </button>
        )}
        {onAddToCart && (
          <button onClick={() => onAddToCart(produit)} style={styles.btnCart}>
            <ShoppingCart size={16} /> Ajouter
          </button>
        )}
      </div>
    </div>
  );
}

const styles = {
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: '8px' },
  image: { width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px' },
  imageVide: { width: '100%', height: '160px', borderRadius: '8px', backgroundColor: 'rgba(55,48,163,0.08)', color: '#3730A3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', fontWeight: 700 },
  nom: { margin: 0, fontSize: '18px', color: '#3730A3' },
  description: { margin: 0, fontSize: '14px', color: '#64748b' },
  prix: { margin: 0, fontSize: '16px', fontWeight: 'bold', color: '#e11d2e' },
  actions: { display: 'flex', gap: '8px', marginTop: 'auto' },
  btnDetails: { flex: 1, padding: '8px', border: '1px solid #3730A3', backgroundColor: 'white', color: '#3730A3', borderRadius: '6px', cursor: 'pointer' },
  btnCart: { flex: 1, padding: '8px', border: 'none', backgroundColor: '#3730A3', color: 'white', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
};

export default ProductCard;