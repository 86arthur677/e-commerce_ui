
import React from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { Store, ClipboardList, Package } from 'lucide-react';

const LIENS = [
  { to: '/admin/produits', label: 'Produits', icon: Package },
  { to: '/admin/vendeurs', label: 'Demandes vendeurs', icon: Store },
  { to: '/admin/commandes', label: 'Les Commandes', icon: ClipboardList },
  { to: '/admin/categorie', label: 'Les Catégories', icon: Package },
];

function AdminLayout({ user }) {
  if (user?.role !== 'ADMIN') return <Navigate to="/" replace />;

  const styleLien = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px 16px',
    borderRadius: 8,
    textDecoration: 'none',
    fontSize: 15,
    fontWeight: 600,
    color: isActive ? '#fff' : '#c7d2fe',
    background: isActive ? '#4f46e5' : 'transparent',
  });

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      alignItems: 'stretch'
    }}>

      <aside style={{
        width: 240,
        minHeight: '100vh',
        background: '#1e1b4b',
        padding: 20,
        flexShrink: 0,
        boxSizing: 'border-box'
      }}>
        <h3 style={{ color: '#fff', margin: '0 0 20px 0' }}>
          Administration
        </h3>

        <nav style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 6
        }}>
          {LIENS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} style={styleLien}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main style={{
        flex: 1,
        minWidth: 0,
        background: '#f4f6f9',
        padding: 20
      }}>
        <Outlet />
      </main>

    </div>
  );
}

export default AdminLayout;
