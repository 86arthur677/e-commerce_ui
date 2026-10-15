import { useNavigate } from 'react-router-dom';
import { Search, User, HelpCircle, ShoppingCart, LogOut, LogIn, Smartphone, Refrigerator, Laptop, Shirt, Settings } from 'lucide-react';

const categories = [
  { nom: 'TELEPHONES', icone: Smartphone },
  { nom: 'ELECTROMENAGER', icone: Refrigerator },
  { nom: 'ELECTRONIQUE', icone: Laptop },
  { nom: 'MODE', icone: Shirt },
];

function Navbar({ user, onLogout, onOpenAuth }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };

  return (
    <div style={styles.headerContainer}>

      {/* BARRE DU HAUT */}
      <div style={styles.topBar}>

        {/* LOGO */}
        <div style={styles.logo} onClick={() => navigate("/")}>
          <span style={{ color: '#3730A3' }}>Mon</span>
          <span style={{ color: '#0B7A3E' }}>E-commerce</span>
          <span style={{ fontSize: '12px', display: 'block', marginTop: '-10px' }}>
            cameroun
          </span>
        </div>


        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Rechercher sur ..."
            style={styles.searchInput}
          />
          <button style={styles.searchBtn}>RECHERCHER</button>
        </div>

        {/* ICONES À DROITE */}
        <div style={styles.rightIcons}>

          {/* UTILISATEUR CONNECTÉ */}
          {user ? (
            <>
              <div
                style={{ ...styles.iconGroup, cursor: "pointer" }}
                onClick={() => navigate("/admin")}
              >
                <Settings size={24} color="#3730A3" />
                <div style={styles.iconText}>Admin</div>
              </div>
              <div
                style={{ ...styles.iconGroup, cursor: "pointer" }}
                onClick={handleLogout}
              >
                <LogOut size={24} color="#3730A3" />
                <div style={styles.iconText}>Déconnexion</div>
              </div>
            </>
          ) : (
            <>
           <div
             style={{ ...styles.iconGroup, cursor: "pointer" }}
             onClick={() => onOpenAuth('login')} // <--- Envoie 'login'
           >
             <LogIn size={24} color="#3730A3" />
             <div style={styles.iconText}>Se connecter</div>
           </div>

           {/* CRÉER UN COMPTE */}
           <div
             style={{ ...styles.iconGroup, cursor: "pointer" }}
             onClick={() => onOpenAuth('register')}
           >
             <User size={24} color="#3730A3" />
             <div style={styles.iconText}>Créer un compte</div>
           </div>
            </>
          )}

          {/* AIDE */}
          <div style={styles.iconGroup}>
            <HelpCircle size={24} color="#3730A3" />
            <div style={styles.iconText}>Aide</div>
          </div>

          {/* PANIER */}
          <div
            style={{ ...styles.iconGroup, cursor: "pointer" }}
            onClick={() => navigate("/panier")}
          >
            <ShoppingCart size={24} color="#3730A3" />
            <div style={styles.iconText}>Panier</div>
          </div>
        </div>
      </div>

      {/* BARRE DES CATÉGORIES */}
      <div style={styles.categoryBar}>
        {categories.map(({ nom, icone: Icone }) => (
          <div key={nom} style={styles.catItem}>
            <Icone size={16} color="#3730A3" />
            {nom}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  headerContainer: {
    backgroundColor: 'white',
    width: '100%'
  },

  topBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 50px',
    height: '80px'
  },

  logo: {
    fontSize: '30px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },

  searchContainer: {
    display: 'flex',
    flex: 1,
    margin: '0 40px',
    maxWidth: '600px'
  },

  searchInput: {
    flex: 1,
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '4px 0 0 4px',
    backgroundColor: '#e9ecef'
  },

  searchBtn: {
    backgroundColor: '#3730A3',
    color: 'white',
    border: 'none',
    padding: '0 20px',
    borderRadius: '0 4px 4px 0',
    fontWeight: 'bold',
    cursor: 'pointer'
  },

  rightIcons: {
    display: 'flex',
    gap: '20px'
  },

  iconGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    cursor: 'pointer'
  },

  iconText: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#333'
  },

  categoryBar: {
    backgroundColor: '#10B981',
    display: 'flex',
    alignItems: 'center',
    padding: '0 50px',
    height: '45px'
  },

  sidebarToggle: {
    backgroundColor: '#3730A3',
    color: 'white',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: '0 20px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },

  catItem: {
    padding: '0 15px',
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#3730A3',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  }
};

//#F97316 orange foncée  #EC4899  rose foncée  #FDBA74  orange clair
export default Navbar;