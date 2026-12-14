import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Edit, Trash2 } from 'lucide-react';


import AddProduct from '../Vendeur/AddProduct';

function AdminDashboard({
    produits, supprimerProduit, setProduitSelectionne, setProduitAModifier, styles
    }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h1>Gestion des Produits</h1>
        <Link
          to="/add-product" style={{display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#3730A3',
           color: 'white', border: 'none', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}  >
          + AJOUTER UN PRODUIT
        </Link>
      </div>
      <table style={styles.table}>
        <thead>
          <tr style={{ backgroundColor: '#3730A3', color: '#fff', textAlign: 'left'}}>
            <th style={styles.th}>ID</th>
            <th style={styles.th}>Nom</th>
            <th style={styles.th}>Prix</th>
            <th style={styles.th}>Categorie</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {produits.map(p => (
            <tr key={p.id}>
              <td style={styles.td}>{p.id}</td>
              <td style={styles.td}>{p.nom}</td>
              <td style={styles.td}>{p.prix} FCFA</td>
              <td style={styles.td}>{p.categorie?.nom}</td>
              <td style={styles.td}>
                <button onClick={() => setProduitSelectionne(p)} style={styles.btnShow} title="Détails">
                  <Eye size={18} />
                </button>

                <button onClick={() => setProduitAModifier(p)} style={styles.btnEdit} title="Modifier">
                  <Edit size={18} />
                </button>

                <button onClick={() => supprimerProduit(p.id)} style={styles.btnDelete} title="Supprimer">
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminDashboard;