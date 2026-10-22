import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle } from 'lucide-react';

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
   <div style={{ padding: '20px', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
     <div style={{ maxWidth: '1000px', margin: '0 auto', background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>

       <h2 style={{ color: '#3730A3', marginBottom: '20px', borderBottom: '2px solid #ffb400', pb: '10px' }}>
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
                 <th style={styles.th}>Documents (CNI/RCM)</th>
                 <th style={styles.th}>Actions</th>
               </tr>
             </thead>
             <tbody>
               {demandes.map((d) => (
                 <tr key={d.id} style={{ borderBottom: '1px solid #ddd' }}>
                   <td style={styles.td}>
                     <strong style={{ color: '#3730A3' }}>{d.nomBoutique}</strong>
                   </td>
                   <td style={styles.td}>{d.prenom} {d.nom}</td>
                   <td style={styles.td}>
                     <div style={{ fontSize: '12px' }}>{d.email}</div>
                     <div style={{ fontSize: '12px', color: '#666' }}>{d.telephone}</div>
                   </td>
                   <td style={styles.td}>
                     <div style={{ fontSize: '12px' }}>CNI: {d.cni}</div>
                     <div style={{ fontSize: '12px' }}>RCM: {d.numRCM}</div>
                   </td>
                   <td style={styles.td}>
              <div style={{ display: 'flex', gap: '8px' }}>
                   {/* Bouton Valider */}
               <button
                      onClick={() => agir(d.id, 'valider')}
                         title="Valider le vendeur"
                        aria-label="Valider le vendeur"
                         style={{
                          ...styles.btn,
                         backgroundColor: '#16a34a',
                         padding: '8px',
                         display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer'
                           }}
                           >
                  <CheckCircle size={20} color="#fff" />
               </button>

                        {/* Bouton Refuser */}
                         <button
                            onClick={() => agir(d.id, 'refuser')}
                             title="Refuser le vendeur"
                            aria-label="Refuser le vendeur"
                            style={{
                            ...styles.btn,
                            backgroundColor: '#dc2626',
                            padding: '8px',
                             display: 'flex',
                            alignItems: 'center',
                             justifyContent: 'center',
                              border: 'none',
                              borderRadius: '6px',
                                      cursor: 'pointer'
                                 }}
                                 >
                               <XCircle size={20} color="#fff" />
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
   th: {
     padding: '12px 15px',
     fontSize: '14px',
     fontWeight: '600',
   },
   td: {
     padding: '12px 15px',
     fontSize: '14px',
     verticalAlign: 'middle',
   },
   btn: {
     color: '#fff',
     border: 'none',
     padding: '6px 12px',
     borderRadius: '4px',
     cursor: 'pointer',
     fontSize: '12px',
     fontWeight: 'bold',
     transition: 'opacity 0.2s'
   }
 };

export default AdminVendeurs;