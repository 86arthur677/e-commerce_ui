import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNotification } from '../context/NotificationContext';
import { CheckCircle, XCircle } from 'lucide-react';

const API = 'http://localhost:9090/api/admin/vendeurs';

function AdminVendeurs() {
  const [demandes, setDemandes] = useState([]);
  const notifier = useNotification();

  // 1. Fonction pour charger les données (GET)
  const charger = () => {
    axios.get(API, { params: { statut: 'EN_ATTENTE' } })
      .then((res) => {
        setDemandes(res.data); // On met à jour la liste avec les données reçues
      })
      .catch((err) => {
        console.error(err);
        notifier('Impossible de charger les demandes.', 'erreur');
      });
  };

  // Charger au montage du composant
  useEffect(() => {
    charger();
  }, []);

  // 2. Fonction pour Valider ou Refuser (PUT)
  const agir = (id, action) => {
    axios.put(`${API}/${id}/${action}`)
      .then(() => {
        // A. On recharge la liste pour faire disparaître la ligne traitée
        charger();
        // B. On affiche la notification de succès
        notifier(action === 'valider' ? 'Vendeur validé avec succès.' : 'Demande refusée.', 'succes');
      })
      .catch((err) => {
        console.error(err);
        notifier("Erreur lors de l'opération.", 'erreur');
      });
  };

  return (
    <div style={{ padding: '20px', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>

        <h2 style={{ color: '#3730A3', marginBottom: '20px', borderBottom: '2px solid #ffb400', paddingBottom: '10px' }}>
          Demandes de vendeurs en attente
        </h2>

        {demandes.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>Aucune demande en attente.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
              <thead>
                <tr style={{ backgroundColor: '#3730A3', color: '#fff', textAlign: 'left' }}>
                  <th style={styles.th}>Boutique</th>
                  <th style={styles.th}>Vendeur</th>
                  <th style={styles.th}>Contact</th>
                  <th style={styles.th}>Documents</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {demandes.map((d) => (
                  <tr key={d.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={styles.td}>
                      <strong style={{ color: '#3730A3' }}>{d.nomBoutique}</strong>
                    </td>
                    <td style={styles.td}>
                      {d.prenom} {d.nomUtilisateur}
                    </td>
                    <td style={styles.td}>
                      <div style={{ fontSize: '12px' }}>{d.email}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>{d.telephone}</div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ fontSize: '11px' }}>CNI: {d.cni}</div>
                      <div style={{ fontSize: '11px' }}>RCM: {d.numRCM}</div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => agir(d.id, 'valider')}
                          title="Valider"
                          style={{ ...styles.btnAction, backgroundColor: '#16a34a' }}
                        >
                          <CheckCircle size={18} color="#fff" />
                          <span style={{ marginLeft: '5px' }}></span>
                        </button>

                        <button
                          onClick={() => agir(d.id, 'refuser')}
                          title="Refuser"
                          style={{ ...styles.btnAction, backgroundColor: '#dc2626' }}
                        >
                          <XCircle size={18} color="#fff" />
                          <span style={{ marginLeft: '5px' }}></span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  th: { padding: '12px 15px', fontSize: '14px', fontWeight: '600' },
  td: { padding: '12px 15px', fontSize: '14px', verticalAlign: 'middle' },
  btnAction: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    padding: '6px 12px',
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold'
  }
};

export default AdminVendeurs;