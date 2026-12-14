import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, ChevronDown, Package, UserCog, Store, ShieldCheck, LogOut } from 'lucide-react';

//ici les adresses réelles de tes routes
const DashboardVendeur = '/vendeur';
const AdminLayout = '/admin';

function MenuCompte({ user, onLogout }) {
  const [ouvert, setOuvert] = useState(false);
  const conteneur = useRef(null);
  const navigate = useNavigate();

  // Ferme le menu au clic à l'extérieur ou avec Échap
  useEffect(() => {
    if (!ouvert) return;
    const clicDehors = (e) => {
      if (conteneur.current && !conteneur.current.contains(e.target)) setOuvert(false);
    };
    const surTouche = (e) => { if (e.key === 'Escape') setOuvert(false); };
    document.addEventListener('mousedown', clicDehors);
    document.addEventListener('keydown', surTouche);
    return () => {
      document.removeEventListener('mousedown', clicDehors);
      document.removeEventListener('keydown', surTouche);
    };
  }, [ouvert]);

  if (!user) return null;

  const liens = [];
  if (user.role !== 'ADMIN') {
    liens.push({ to: '/mes-commandes', label: 'Mes commandes', Icone: Package });
  }
  liens.push({ to: '/mon-profil', label: 'Mon profil', Icone: UserCog });
  if (user.role === 'VENDEUR') {
    liens.push({ to: DashboardVendeur, label: 'Espace vendeur', Icone: Store });
  }
  if (user.role === 'ADMIN') {
    liens.push({ to: AdminLayout, label: 'Administration', Icone: ShieldCheck });
  }

  const deconnecter = () => {
    setOuvert(false);
    onLogout();
    navigate('/');
  };

  return (
    <div style={s.conteneur} ref={conteneur}>
      <style>{`
        .mc-item:hover, .mc-item:focus-visible { background: #f1f5f9; outline: none; }
        .mc-declencheur:hover { background: #f1f5f9; }
      `}</style>

      <button
        type="button"
        className="mc-declencheur"
        style={s.declencheur}
        onClick={() => setOuvert(!ouvert)}
        aria-haspopup="menu"
        aria-expanded={ouvert}
      >
        <User size={22} color="#3730A3" />
        <span style={s.libelle}>
          <span style={s.prenom}>{user.nom || 'Mon compte'}</span>
          <ChevronDown size={12} />
        </span>
      </button>

      {ouvert && (
        <div style={s.menu} role="menu">
          <div style={s.identite}>
            <div style={s.identiteNom}>{user.prenom} {user.nom}</div>
            <div style={s.identiteMail}>{user.email}</div>
          </div>

          {liens.map(({ to, label, Icone }) => (
            <Link
              key={to} to={to} role="menuitem" className="mc-item" style={s.item}
              onClick={() => setOuvert(false)}
            >
              <Icone size={17} color="#3730A3" /> {label}
            </Link>
          ))}

          <button type="button" role="menuitem" className="mc-item" style={{ ...s.item, color: '#b91c1c' }} onClick={deconnecter}>
            <LogOut size={17} /> Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}

const s = {
  conteneur: { position: 'relative' },
  declencheur: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none',
    border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 8, color: '#1e1b4b',
    fontSize: 12, fontWeight: 500,
  },
  libelle: { display: 'flex', alignItems: 'center', gap: 2 },
  nom: { maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  menu: {
    position: 'absolute', right: 0, top: 'calc(100% + 8px)', minWidth: 230, zIndex: 1200,
    background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6,
    boxShadow: '0 12px 28px rgba(15, 23, 42, 0.15)',
  },
  identite: { padding: '10px 12px 12px', borderBottom: '1px solid #f1f5f9', marginBottom: 6 },
  identiteNom: { fontWeight: 700, color: '#1e1b4b', fontSize: 14 },
  identiteMail: { color: '#64748b', fontSize: 12, overflowWrap: 'anywhere' },
  item: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8,
    color: '#334155', fontSize: 14, fontWeight: 500, textDecoration: 'none',
    width: '100%', boxSizing: 'border-box', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
  },
};

export default MenuCompte;