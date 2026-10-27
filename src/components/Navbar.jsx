import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Smartphone,
  Refrigerator,
  Laptop,
  Shirt,
  Tag,
  Settings,
  LogOut,
  LogIn,
  User,
  ShoppingCart,
  Menu,
  Search,
  ChevronDown,
  ChevronRight,
  X,
  LoaderCircle,
  PackageSearch,
} from 'lucide-react';

const API_CATEGORIES = 'http://localhost:9090/api/categorie';
const API_PRODUITS = 'http://localhost:9090/api/produits';

function Navbar({ user, onLogout, onOpenAuth }) {
  const [categories, setCategories] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState([]);
  const [messageRecherche, setMessageRecherche] = useState('');
  const [chargement, setChargement] = useState(false);
  const [afficherSuggestions, setAfficherSuggestions] = useState(false);

  const searchRef = useRef(null);
  const navigate = useNavigate();

  // Charger les catégories depuis le backend.
  useEffect(() => {
    axios
      .get(API_CATEGORIES)
      .then((res) => {
        setCategories(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        console.error('Erreur lors du chargement des catégories :', err);
      });
  }, []);

  // Fermer les suggestions quand on clique en dehors de la recherche.
  useEffect(() => {
    const fermerSiExterieur = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setAfficherSuggestions(false);
      }
    };

    document.addEventListener('mousedown', fermerSiExterieur);
    return () => document.removeEventListener('mousedown', fermerSiExterieur);
  }, []);

  // Recherche automatique après une courte pause de frappe.
  useEffect(() => {
    const terme = recherche.trim();

    if (terme.length < 2) {
      setResultats([]);
      setMessageRecherche('');
      setChargement(false);
      setAfficherSuggestions(Boolean(terme));
      return undefined;
    }

    setAfficherSuggestions(true);
    setChargement(true);
    setMessageRecherche('');

    const timer = setTimeout(async () => {
      try {
        const reponse = await axios.get(
          `${API_PRODUITS}/${encodeURIComponent(terme)}`
        );

        const produits = Array.isArray(reponse.data)
          ? reponse.data
          : reponse.data
            ? [reponse.data]
            : [];

        // Ignore une réponse si le texte a changé entre-temps.
        setResultats(produits);
        setMessageRecherche(
          produits.length === 0 ? 'Aucun produit trouvé.' : ''
        );
      } catch (erreur) {
        console.error('Erreur lors de la recherche :', erreur);
        setResultats([]);
        setMessageRecherche('La recherche est momentanément indisponible.');
      } finally {
        setChargement(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [recherche]);

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  const getIcon = (nom = '') => {
    const n = nom
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

    if (n.includes('telephone')) return Smartphone;
    if (n.includes('electromenager') || n.includes('electro-menager')) {
      return Refrigerator;
    }
    if (
      n.includes('electronique') ||
      n.includes('informatique') ||
      n.includes('ordinateur')
    ) {
      return Laptop;
    }
    if (n.includes('mode') || n.includes('vetement')) return Shirt;
    return Tag;
  };

  const lancerRecherche = () => {
    const terme = recherche.trim();

    if (!terme) {
      setResultats([]);
      setMessageRecherche('Saisis au moins deux caractères pour rechercher.');
      setAfficherSuggestions(true);
      return;
    }

    setAfficherSuggestions(true);
    setChargement(true);
    setMessageRecherche('');

    axios
      .get(`${API_PRODUITS}/${encodeURIComponent(terme)}`)
      .then((res) => {
        const produits = Array.isArray(res.data)
          ? res.data
          : res.data
            ? [res.data]
            : [];
        setResultats(produits);
        setMessageRecherche(produits.length ? '' : 'Aucun produit trouvé.');
      })
      .catch((err) => {
        console.error('Erreur lors de la recherche :', err);
        setResultats([]);
        setMessageRecherche('La recherche est momentanément indisponible.');
      })
      .finally(() => setChargement(false));
  };

  const ouvrirProduit = (produit) => {
    setAfficherSuggestions(false);
    setRecherche('');

    navigate(`/produits/${produit.id}`);
  };

  const effacerRecherche = () => {
    setRecherche('');
    setResultats([]);
    setMessageRecherche('');
    setAfficherSuggestions(false);
  };

  return (
    <div style={styles.headerContainer}>
      {/* BARRE DU HAUT */}
      <div style={styles.topBar}>
        {/* LOGO */}
        <div style={styles.logo} onClick={() => navigate('/')} role="button" tabIndex={0}>
          <span style={{ color: '#3730A3' }}>Mon</span>
          <span style={{ color: '#0B7A3E' }}>E-commerce</span>
          <span style={styles.logoSousTitre}>cameroun</span>
        </div>

        {/* RECHERCHE AVEC SUGGESTIONS */}
        <div style={styles.searchContainer} ref={searchRef}>
          <div style={styles.searchField}>
            <Search size={19} color="#6B7280" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Rechercher un produit..."
              value={recherche}
              onChange={(e) => {
                setRecherche(e.target.value);
                setAfficherSuggestions(true);
              }}
              onFocus={() => {
                if (recherche.trim()) setAfficherSuggestions(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  lancerRecherche();
                }
                if (e.key === 'Escape') setAfficherSuggestions(false);
              }}
              style={styles.searchInput}
              aria-label="Rechercher un produit"
              autoComplete="off"
            />

            {recherche && (
              <button
                type="button"
                onClick={effacerRecherche}
                style={styles.clearButton}
                aria-label="Effacer la recherche"
              >
                <X size={17} />
              </button>
            )}

            {chargement && (
              <LoaderCircle size={18} color="#3730A3" style={styles.spinner} />
            )}
          </div>

          <button
            type="button"
            onClick={lancerRecherche}
            style={styles.searchBtn}
            disabled={chargement}
          >
            <Search size={16} />
            <span>RECHERCHER</span>
          </button>

          {afficherSuggestions && recherche.trim().length >= 2 && (
            <div style={styles.resultatsRecherche}>
              {chargement && resultats.length === 0 ? (
                <div style={styles.etatRecherche}>
                  <LoaderCircle size={18} style={styles.spinner} />
                  Recherche des produits...
                </div>
              ) : resultats.length > 0 ? (
                <>
                  <div style={styles.resultatsTitre}>
                    Suggestions de produits
                  </div>
                  {resultats.slice(0, 6).map((produit) => (
                    <button
                      type="button"
                      key={produit.id}
                      style={styles.resultatProduit}
                      onClick={() => ouvrirProduit(produit)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#F8FAFC';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#FFFFFF';
                      }}
                    >
                      {produit.image ? (
                        <img
                          src={`http://localhost:9090/images-produits/${encodeURIComponent(produit.image)}`}
                          alt={produit.nom || 'Produit'}
                          style={styles.imageProduit}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div style={styles.imagePlaceholder}>
                          <PackageSearch size={22} color="#9CA3AF" />
                        </div>
                      )}

                      <span style={styles.infosProduit}>
                        <span style={styles.nomProduit}>
                          {produit.nom || 'Produit sans nom'}
                        </span>
                        <span style={styles.prixProduit}>
                          {Number(produit.prix).toLocaleString('fr-FR')} FCFA
                        </span>
                      </span>
                      <ChevronRight size={17} color="#9CA3AF" />
                    </button>
                  ))}
                  {resultats.length > 6 && (
                    <div style={styles.piedSuggestions}>
                      Affichage des 6 premiers résultats. Précise ta recherche
                      pour affiner les résultats.
                    </div>
                  )}
                </>
              ) : (
                <div style={styles.etatRecherche}>
                  <PackageSearch size={20} color="#9CA3AF" />
                  <span>{messageRecherche || 'Aucun produit trouvé.'}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ICÔNES À DROITE */}
        <div style={styles.rightIcons}>
          {user ? (
            <>
              <div
                style={styles.iconGroup}
                onClick={() => navigate(user.role === 'ADMIN' ? '/admin' : '/vendeur')}
              >
                <Settings size={22} color="#3730A3" />
                <div style={styles.iconText}>
                  {user.role === 'ADMIN' ? 'Admin' : 'Espace vendeur'}
                </div>
              </div>

              <div style={styles.iconGroup} onClick={handleLogout}>
                <LogOut size={22} color="#3730A3" />
                <div style={styles.iconText}>Déconnexion</div>
              </div>
            </>
          ) : (
            <>
              <div style={styles.iconGroup} onClick={() => onOpenAuth('login')}>
                <LogIn size={22} color="#3730A3" />
                <div style={styles.iconText}>Connexion</div>
              </div>

              <div style={styles.iconGroup} onClick={() => onOpenAuth('register')}>
                <User size={22} color="#3730A3" />
                <div style={styles.iconText}>Compte</div>
              </div>
            </>
          )}

          <div style={styles.iconGroup} onClick={() => navigate('/panier')}>
            <ShoppingCart size={22} color="#3730A3" />
            <div style={styles.iconText}>Panier</div>
          </div>
        </div>
      </div>

      {/* BARRE DES CATÉGORIES */}
    <div style={styles.categoryBar}>
      <div
        style={styles.allCatsButton}
        onClick={() => setIsMenuOpen((prev) => !prev)}
        role="button"
        tabIndex={0}
      >
        <Menu size={18} color="white" />

        <span>Toutes les catégorie</span>

        <ChevronDown
          size={16}
          color="white"
          style={{
            ...styles.chevron,
            transform: isMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </div>

        {isMenuOpen && (
          <div style={styles.dropdownMenu}>
            {categories.length > 0 ? (
              categories.map((cat) => {
                const IconComponent = getIcon(cat.nom);
                return (
                  <div
                    key={cat.id}
                    style={styles.dropdownItem}
                    onClick={() => {
                      navigate(`/categorie/${cat.id}`);
                      setIsMenuOpen(false);
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#F3F4F6';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#FFFFFF';
                    }}
                  >
                    <div style={styles.categorieItemGauche}>
                      <IconComponent size={18} color="#3730A3" />
                      <span>{cat.nom}</span>
                    </div>
                    <ChevronRight size={14} color="#9CA3AF" />
                  </div>
                );
              })
            ) : (
              <div style={styles.aucuneCategorie}>
                Aucune catégorie disponible.
              </div>
            )}
          </div>
        )}

        <div style={styles.messagePromotionnel}>
          livraison gratuit pour la premiere fois !!
        </div>
      </div>
    </div>
  );
}

const styles = {
  headerContainer: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)',
    position: 'relative',
    zIndex: 1000,
  },
  topBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '22px',
    padding: '10px 32px',
    minHeight: '78px',
    boxSizing: 'border-box',
  },
  logo: {
    fontSize: '25px',
    fontWeight: 800,
    cursor: 'pointer',
    lineHeight: 1.1,
    whiteSpace: 'nowrap',
  },
  logoSousTitre: {
    fontSize: '10px',
    display: 'block',
    marginTop: '4px',
    marginLeft: '2px',
    color: '#666666',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  },
  searchContainer: {
    display: 'flex',
    flex: 1,
    margin: '0 12px',
    maxWidth: '650px',
    minWidth: '180px',
    position: 'relative',
    alignItems: 'stretch',
  },
  searchField: {
    display: 'flex',
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: '10px',
    padding: '0 12px',
    backgroundColor: '#F8FAFC',
    border: '1px solid #D1D5DB',
    borderRight: 'none',
    borderRadius: '10px 0 0 10px',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  },
  searchInput: {
    width: '100%',
    minWidth: 0,
    padding: '13px 0',
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    color: '#111827',
    fontSize: '14px',
  },
  clearButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px',
    border: 'none',
    background: 'transparent',
    color: '#6B7280',
    cursor: 'pointer',
  },
  spinner: {
    animation: 'spin 1s linear infinite',
    flexShrink: 0,
  },
  searchBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: '#3730A3',
    color: '#FFFFFF',
    border: '1px solid #3730A3',
    padding: '0 16px',
    borderRadius: '0 10px 10px 0',
    fontWeight: 700,
    fontSize: '12px',
    letterSpacing: '0.2px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  rightIcons: {
    display: 'flex',
    alignItems: 'center',
    gap: '18px',
    flexShrink: 0,
  },
  iconGroup: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  iconText: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#333333',
  },

 categoryBar: {
   backgroundColor: '#10B981',
   display: 'flex',
   alignItems: 'center',
   padding: '0 30px',
   height: '45px',
   position: 'relative',
 },

 allCatsButton: {
   display: 'flex',
   alignItems: 'center',
   gap: '10px',
   cursor: 'pointer',
   color: 'white',
   height: '100%',
 },

 chevron: {
   marginLeft: 'auto',
   transition: 'transform 0.2s',
 },

  allCatsButton: {
    backgroundColor: '#3730A3',
    color: '#FFFFFF',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: '0 20px',
    fontWeight: 700,
    fontSize: '13px',
    cursor: 'pointer',
    gap: '10px',
    width: '250px',
    boxSizing: 'border-box',
  },
  dropdownMenu: {
    position: 'absolute',
    top: '45px',
    left: '32px',
    width: '250px',
    backgroundColor: '#FFFFFF',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.15)',
    border: '1px solid #E5E7EB',
    borderRadius: '0 0 10px 10px',
    overflow: 'hidden',
    zIndex: 1100,
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 20px',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#333333',
    borderBottom: '1px solid #F3F4F6',
    backgroundColor: '#FFFFFF',
    transition: 'background-color 0.2s',
  },
  categorieItemGauche: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  aucuneCategorie: {
    padding: '15px',
    color: '#666666',
  },
  messagePromotionnel: {
    color: '#FFFFFF',
    fontSize: '12px',
    marginLeft: '20px',
    fontWeight: 600,
  },
  resultatsRecherche: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    border: '1px solid #E5E7EB',
    borderRadius: '12px',
    overflow: 'hidden',
    zIndex: 2000,
    boxShadow: '0 16px 35px rgba(15, 23, 42, 0.16)',
    maxHeight: '430px',
    overflowY: 'auto',
  },
  resultatsTitre: {
    padding: '12px 15px 8px',
    color: '#6B7280',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.7px',
    textTransform: 'uppercase',
  },
  resultatProduit: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    padding: '11px 14px',
    border: 'none',
    borderBottom: '1px solid #F1F5F9',
    backgroundColor: '#FFFFFF',
    color: '#111827',
    textAlign: 'left',
    cursor: 'pointer',
    boxSizing: 'border-box',
  },
  imageProduit: {
    width: '52px',
    height: '52px',
    borderRadius: '8px',
    objectFit: 'cover',
    backgroundColor: '#F3F4F6',
    flexShrink: 0,
  },
  imagePlaceholder: {
    width: '52px',
    height: '52px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    backgroundColor: '#F3F4F6',
    flexShrink: 0,
  },
  infosProduit: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    flex: 1,
    minWidth: 0,
  },
  nomProduit: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#111827',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  prixProduit: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#3730A3',
  },
  etatRecherche: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '18px 15px',
    color: '#6B7280',
    fontSize: '13px',
  },
  piedSuggestions: {
    padding: '10px 14px',
    backgroundColor: '#F8FAFC',
    color: '#64748B',
    fontSize: '11px',
    lineHeight: 1.5,
  },
};

export default Navbar;
