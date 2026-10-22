import React, { useEffect, useState } from 'react';
import axios from 'axios';

const libelleStatut = (s) => ({
  EN_ATTENTE: 'En attente',
  EN_PREPARATION: 'En préparation',
  EXPEDIEE: 'Expédiée',
  LIVREE: 'Livrée',
  ANNULEE: 'Annulée',
}[s] || s);

function MesCommandes({ user }) {
  const [commandes, setCommandes] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    axios.get(`http://localhost:9090/api/commandes/user/${user.id}`)
      .then(res => setCommandes(res.data))
      .catch(err => console.error(err))
      .finally(() => setChargement(false));
  }, [user]);

  if (chargement) return <p style={{ padding: 20 }}>Chargement...</p>;
  if (commandes.length === 0) return <p style={{ padding: 20 }}>Vous n'avez pas encore de commande.</p>;

  return (
    <div style={{ maxWidth: 800, margin: '30px auto', padding: 20 }}>
      <h2 style={{ color: '#3730A3' }}>Mes commandes</h2>
      {commandes.map(c => (
        <div key={c.id} style={{ border: '1px solid #d1d9e6', borderRadius: 10, padding: 16, marginBottom: 16,  backgroundColor: '#3730A3', color: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
            <span>Commande n°{c.id}</span>
            <span>{c.statut}</span>
          </div>
          <p style={{ fontSize: 13, color: '#fff' }}>
            {c.dateCommande ? new Date(c.dateCommande).toLocaleString() : "Date non définie"} · {c.adresseLivraison}
          </p>
        {c.lignes.map((l, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginTop: 4 }}>
            <span>{l.nomProduit} × {l.quantite} <em style={{ color: '#fff' }}>({libelleStatut(l.statut)})</em></span>
            <span>{l.prixTotal.toLocaleString('fr-FR')} FCFA</span>
          </div>
        ))}
          <p style={{ textAlign: 'right', fontWeight: 'bold', marginTop: 10, color: '#fff' }}>
           Total : {Number(c.montantTotal ?? 0).toLocaleString('fr-FR')} FCFA
          </p>
        </div>
      ))}
    </div>
  );
}

export default MesCommandes;