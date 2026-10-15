{/*import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CreditCard, Trash2, ShoppingBag } from 'lucide-react';
 {/* https://mui.com/material-ui/material-icons/?query=phone */}
 {/*function Panier() {
  const [articles, setArticles] = useState([]);
  const [total, setTotal] = useState(0);

  // 1. Charger les articles du panier au démarrage
  useEffect(() => {
    const panierInitial = JSON.parse(localStorage.getItem("panier")) || [];
    setArticles(panierInitial);
    calculerTotal(panierInitial);
  }, []);

  const calculerTotal = (items) => {
    const t = items.reduce((acc, item) => acc + (item.prix * item.quantite), 0);
    setTotal(t);
  };

  // 2. FONCTION POUR PASSER LA COMMANDE
  const validerCommande = () => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      alert("Veuillez vous connecter pour commander !");
      return;
    }

    // On prépare le format attendu par le Backend (LigneCommande)
    const lignesCommande = articles.map(item => ({
      produit: { id: item.id },
      quantite: item.quantite
    }));

    // Appel au Controller que tu as créé
    axios.post(`http://localhost:9090/api/commandes/creer`, lignesCommande, {
      params: { userId: user.id } // On passe l'ID de l'utilisateur
    })
    .then(res => {
      alert("Commande enregistrée avec succès !");
      localStorage.removeItem("panier"); // On vide le panier
      window.location.href = "/"; // Retour à l'accueil
    })
    .catch(err => {
      console.error(err);
      alert("Erreur lors de la commande : " + err.response?.data?.message);
    });
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}><ShoppingBag /> Mon Panier</h2>

      {articles.length === 0 ? (
        <p>Votre panier est vide.</p>
      ) : (
        <>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Produit</th>
                <th>Prix</th>
                <th>Quantité</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((item, index) => (
                <tr key={index}>
                  <td>{item.Nom}</td>
                  <td>{item.prix} FCFA</td>
                  <td>{item.quantite}</td>
                  <td>{item.prix * item.quantite} FCFA</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={styles.summary}>
            <h3>Total à payer : <span style={{color: '#002d72'}}>{total} FCFA</span></h3>
            <button onClick={validerCommande} style={styles.btnValider}>
              <CreditCard size={20} /> CONFIRMER LA COMMANDE
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: { padding: '40px', maxWidth: '800px', margin: '0 auto' },
  title: { color: '#3730A3', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' },
  table: { width: '100%', borderCollapse: 'collapse', marginBottom: '30px' },
  summary: { textAlign: 'right', padding: '20px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
  btnValider: { backgroundColor: '#ffb400', color: '#3730A3', border: 'none', padding: '15px 30px', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }
};

export default Panier; */}