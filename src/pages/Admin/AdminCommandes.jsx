import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ChevronDown, ChevronRight } from 'lucide-react';

const STATUTS = ['TOUS', 'EN_ATTENTE', 'EN_PREPARATION', 'EXPEDIEE', 'LIVREE', 'ANNULEE'];

const formatPrix = (n) => Number(n || 0).toLocaleString('fr-FR');

function AdminCommandes() {
  const [commandes, setCommandes] = useState([]);
  const [filtre, setFiltre] = useState('TOUS');
  const [recherche, setRecherche] = useState('');
  const [ouverte, setOuverte] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:9090/api/admin/commandes')
      .then(res => setCommandes(res.data))
      .catch(err => console.error(err))
      .finally(() => setChargement(false));
  }, []);

  const affichees = commandes.filter(c =>
    (filtre === 'TOUS' || c.statutGlobal === filtre) &&
    (`${c.client} ${c.emailClient} ${c.id}`).toLowerCase().includes(recherche.toLowerCase())
  );

  const totalVentes = affichees.reduce((s, c) => s + (c.montantTotal || 0), 0);

const th = {textAlign: 'left',padding: 10,borderBottom: '2px solid #e2e8f0',fontSize: 13, color: '#fff'};
  const td = { padding: 10, borderBottom: '1px solid #e2e8f0', fontSize: 14 };

  if (chargement) return <p>Chargement...</p>;

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Gestion des commandes</h1>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <input
          placeholder="Rechercher (client, e-mail, n°)"
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', minWidth: 260 }}
        />
        <select value={filtre} onChange={e => setFiltre(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1' }}>
          {STATUTS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <span style={{ alignSelf: 'center', color: '#475569' }}>
          {affichees.length} commande(s) · {formatPrix(totalVentes)} FCFA
        </span>
      </div>

      {affichees.length === 0 ? <p>Aucune commande.</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
          <thead>
          <tr style={{ backgroundColor: '#3730A3', color: '#fff', textAlign: 'left' }}>
              <th style={th}></th>
              <th style={th}>N°</th>
              <th style={th}>Date</th>
              <th style={th}>Client</th>
              <th style={th}>Montant</th>
              <th style={th}>Statut</th>
            </tr>
          </thead>
          <tbody>
            {affichees.map(c => (
              <React.Fragment key={c.id}>
                <tr onClick={() => setOuverte(ouverte === c.id ? null : c.id)} style={{ cursor: 'pointer' }}>
                  <td style={td}>{ouverte === c.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</td>
                  <td style={td}>#{c.id}</td>
                  <td style={td}>{new Date(c.dateCommande).toLocaleDateString('fr-FR')}</td>
                  <td style={td}>{c.client}</td>
                  <td style={td}>{formatPrix(c.montantTotal)} FCFA</td>
                  <td style={td}>{c.statutGlobal}</td>
                </tr>

                {ouverte === c.id && (
                  <tr>
                    <td colSpan={6} style={{ ...td, background: '#f8fafc' }}>
                      <p style={{ margin: '0 0 8px 0', fontSize: 13, color: '#475569' }}>
                        {c.emailClient} · {c.telClient} · Livraison : {c.adresseLivraison}
                      </p>
                      {c.lignes.map(l => (
                        <div key={l.ligneId} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                          <span>
                            {l.nomProduit} × {l.quantite}
                            <em style={{ color: '#64748b' }}> — {l.boutique} ({l.statut})</em>
                          </span>
                          <span>{formatPrix(l.prixTotal)} FCFA</span>
                        </div>
                      ))}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminCommandes;