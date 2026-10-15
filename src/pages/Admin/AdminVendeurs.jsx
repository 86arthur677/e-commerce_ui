import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:9090/api/admin/vendeurs';

function AdminVendeurs() {
  const [demandes, setDemandes] = useState([]);

  const charger = () => {
    axios.get(API, { params: { statut: 'EN_ATTENTE' } })
      .then(res => setDemandes(res.data))
      .catch(err => console.error(err));
  };

  useEffect(charger, []);

  const agir = (id, action) => {
    axios.put(`${API}/${id}/${action}`)
      .then(charger)
      .catch(() => alert("Erreur lors de l'opération"));
  };

  return (
    <div style={{ maxWidth: 900, margin: '30px auto', padding: 20 }}>
      <h2 style={{ color: '#3730A3' }}>Demandes de vendeurs en attente</h2>
      {demandes.length === 0 && <p>Aucune demande en attente.</p>}
      {demandes.map(d => (
        <div key={d.id} style={{ border: '1px solid #d1d9e6', borderRadius: 10, padding: 16, marginBottom: 14, background: '#fff' }}>
          <strong>{d.nomBoutique}</strong>
          <p style={{ margin: '6px 0', fontSize: 14 }}>
            {d.nomUtilisateur} · {d.email} · {d.telephone}
          </p>
          <p style={{ margin: '6px 0', fontSize: 14, color: '#555' }}>
            CNI : {d.cni} · RCM : {d.numRCM}
          </p>
          <button onClick={() => agir(d.id, 'valider')}
            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 6, cursor: 'pointer', marginRight: 8 }}>
            Valider
          </button>
          <button onClick={() => agir(d.id, 'refuser')}
            style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 6, cursor: 'pointer' }}>
            Refuser
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminVendeurs;