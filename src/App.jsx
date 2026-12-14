import { useEffect, useState } from 'react'
import axios from 'axios'
//import { useLocation } from 'react-router-dom'; //useLocation est pour specialiser ou afficher tel ou tel chose
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import MonProfil from './components/MonProfil';
import MenuCompte from './components/MenuCompte';

import Home from './pages/Home';

import MesCommandes from './pages/Client/MesCommandes';
import Panier from './pages/Client/Panier'
//import AddPanier from './pages/Client/AddPanier'
import ProductDetails from './pages/Client/ProductDetails';
import PaiementTermine from './pages/Client/je PaiementTermine';

import Auth from './pages/auth/Auth';
import Register from './pages/auth/Register';

import AddProduct from './pages/Vendeur/AddProduct';
import UpdateProduct from './pages/Vendeur/UpdateProduct';
import DashboardVendeur from './pages/Vendeur/DashboardVendeur';

import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminLayout from './pages/Admin/AdminLayout';
import AdminVendeurs from './pages/Admin/AdminVendeurs';
import AdminCommandes from './pages/Admin/AdminCommandes';
import AdminCategorie from './pages/Admin/AdminCategorie';
import { useNotification } from './pages/context/NotificationContext';

const ProtectedRoute = ({ user, children }) =>
  user ? children : <Navigate to="/login" replace />;

function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [produits, setProduits] = useState([]);
   const [authMode, setAuthMode] = useState('login');
  const [produitAModifier, setProduitAModifier] = useState(null);
  const [produitSelectionne, setProduitSelectionne] = useState(null);
  const notifier = useNotification();
  const location = useLocation();

  const estAdmin = location.pathname.startsWith('/admin');


  // user lu directement depuis le localStorage au démarrage
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  useEffect(() => {
    fetchProduits();
  }, []);

  const fetchProduits = () => {
    axios.get("http://localhost:9090/api/produits")
      .then(res => setProduits(res.data))
      .catch(err => console.error("Erreur chargement produits:", err));
  };

  // Appelée par Auth après une connexion réussie
  const handleLogin = (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    fetchProduits();
  };
  const handleUserUpdate = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  const supprimerProduit = (id) => {
    if (window.confirm("Voulez-vous vraiment supprimer ce produit ?")) {
      axios.delete(`http://localhost:9090/api/produits/${id}`)
  .then(() => {
    notifier('Produit supprimé.', 'succes');
    setProduits(produits.filter(p => p.id !== id));
  })
  .catch(() => notifier('Suppression impossible.', 'erreur'));
  };
  }

return (

    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

      <Navbar
        user={user}
        onLogout={handleLogout}
        onOpenAuth={(mode) => {
          setAuthMode(mode);
          setIsAuthOpen(true);
        }}
      />

      <div style={{ flex: 1, padding: '20px' }}>
       <Routes>
         <Route path="/" element={<Home produits={produits} />} />

         <Route path="/login" element={user ? <Navigate to="/" replace /> : <Auth onLogin={handleLogin} />} />
         <Route path="/register" element={<Register />} />

         {/* ESPACE ADMIN : sidebar + pages imbriquées */}
         <Route path="/admin" element={<AdminLayout user={user} />}>
           <Route index element={<Navigate to="produits" replace />} />
           <Route path="produits" element={
             <AdminDashboard
               produits={produits}
               supprimerProduit={supprimerProduit}
               setProduitSelectionne={setProduitSelectionne}
               setProduitAModifier={setProduitAModifier}
               styles={styles}
             />
           } />
           <Route path="commandes" element={<AdminCommandes />} />
           <Route path="categorie" element={<AdminCategorie />} />
           <Route path="vendeurs" element={<AdminVendeurs />} />
         </Route>

         <Route path="/add-product" element={
           <ProtectedRoute user={user}>
             <AddProduct user={user} />
           </ProtectedRoute>
         } />

         <Route path="/panier" element={
           <ProtectedRoute user={user}>
             <Panier user={user} />
           </ProtectedRoute>
         } />

         <Route path="/mes-commandes" element={
           <ProtectedRoute user={user}>
             <MesCommandes user={user} />
           </ProtectedRoute>
         } />

         <Route path="/vendeur" element={
           user?.role === 'VENDEUR'
             ? <DashboardVendeur user={user} />
             : <Navigate to="/" replace />
         } />

         <Route path="/paiement-termine" element={
             <PaiementTermine />
         }/>

         <Route path="/mon-profil" element={
            <ProtectedRoute user={user}>
            <MonProfil user={user} onUserUpdate={handleUserUpdate} />
            </ProtectedRoute>
         } />
       </Routes>
      </div>

      {/* NOUVELLE MODALE D'AUTH */}
     <AuthModal
       isOpen={isAuthOpen}
       mode={authMode}
       onClose={() => setIsAuthOpen(false)}
       onLogin={handleLogin}
     />

      {produitSelectionne && (
        <ProductDetails produit={produitSelectionne} onClose={() => setProduitSelectionne(null)} />
      )}

     {produitAModifier && (
       <UpdateProduct
         produitInitial={produitAModifier}
         onCancel={() => setProduitAModifier(null)}
         onUpdateSuccess={() => { setProduitAModifier(null); fetchProduits(); }}
       />
     )}
    {/*<AddPanier/>*/}

      {!estAdmin && <Footer />}
    </div>

);
}
const styles = {
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { border: '1px solid #ddd', padding: '12px', textAlign: 'left' },
  td: { border: '1px solid #ddd', padding: '12px' },
  btnAdd: { backgroundColor: '#10B981', color: '#3730A3', border: 'none', padding: '10px 20px', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' },
  btnShow: { backgroundColor: '#17a2b8', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' },
  btnEdit: { backgroundColor: '#ffc107', color: 'black', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' },
  btnDelete: { backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' },
};
export default App;