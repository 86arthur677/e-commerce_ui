import React, { useState } from 'react';
import { ShoppingCart, Info, ChevronUp } from 'lucide-react';
import { useCart } from './context/CartContext';
import { useNotification } from './context/NotificationContext';

const API = 'http://localhost:9090';

const formatPrix = (prix) => Number(prix).toLocaleString('fr-FR');
const getNom = (p) => p.Nom || p.nom || 'Produit';
const getDescription = (p) => p.description || 'Aucune description disponible.';


const getImage = (p) => {
  const img = p.image || p.imageUrl || p.photo;
  if (!img) return null;
  if (img.startsWith('http')) return img;
  return `${API}/images-produits/${encodeURIComponent(img)}`;
};

// Image du produit, ou une pastille avec l'initiale si aucune image n'existe (ou si elle ne charge pas)
function Visuel({ produit, taille }) {
  const [erreur, setErreur] = useState(false);
  const src = getImage(produit);

  if (src && !erreur) {
    return (
      <img
        src={src}
        alt={getNom(produit)}
        onError={() => setErreur(true)}
        style={{ width: taille, height: taille, objectFit: 'cover', borderRadius: 8, display: 'block' }}
      />
    );
  }
  return (
    <div style={{ width: taille, height: taille, borderRadius: 8, backgroundColor: 'rgba(55,48,163,0.08)', color: '#3730A3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: taille / 3, fontWeight: 700 }}>
      {getNom(produit).charAt(0).toUpperCase()}
    </div>
  );
}

function VignettePromo({ produit, fond }) {
  return (
    <div style={{ ...styles.vignette, backgroundColor: fond }}>
      <Visuel produit={produit} taille={115} />

      <div style={styles.vignetteTexte}>
        <div style={styles.vignetteNom}>
          {getNom(produit)}
        </div>

        <div style={styles.vignettePrix}>
          {formatPrix(produit.prix)} FCFA
        </div>
      </div>
    </div>
  );
}

function CarteOffre({ produit, onAddToCart }) {
  const [voirDescription, setVoirDescription] = useState(false);

  return (
    <div className="offre-carte" style={styles.carte}>
      <div style={styles.carteImage}>
        <Visuel produit={produit} taille={160} />
      </div>

      <div style={styles.carteEntete}>
        <div style={styles.carteNom}>{getNom(produit)}</div>
        <button
          type="button"
          onClick={() => setVoirDescription(!voirDescription)}
          style={styles.carteInfoBtn}
          title={voirDescription ? 'Masquer la description' : 'Voir la description'}
          aria-expanded={voirDescription}
          aria-label="Description du produit"
        >
          {voirDescription ? <ChevronUp size={18} /> : <Info size={18} />}
        </button>
      </div>

      {voirDescription && (
        <div style={styles.carteDescription}>{getDescription(produit)}</div>
      )}

      <div style={styles.cartePrix}>{formatPrix(produit.prix)} FCFA</div>

      {onAddToCart && (
        <button
          onClick={() => onAddToCart(produit)}
          disabled={produit.stock < 1}
          style={{ ...styles.carteBtn, opacity: produit.stock < 1 ? 0.5 : 1, cursor: produit.stock < 1 ? 'not-allowed' : 'pointer' }}
        >
          <ShoppingCart size={16} /> {produit.stock < 1 ? 'Épuisé' : 'Ajouter au panier'}
        </button>
      )}
    </div>
  );
}

function Home({ produits = [] }) {
  const { ajouter } = useCart();
  const notifier = useNotification();
  const vedettes = produits.slice(0, 4);
  const fonds = ['#E0E7FF', '#D1FAE5', '#EDE9FE', '#EDE9FE' ];


  const ajouterAuPanier = (produit) => {
    ajouter(produit);
    notifier(`${getNom(produit)} ajouté au panier.`, 'succes');
  };

  return (
      <div style={{ backgroundColor: '#ffffff', minHeight: '100vh' }}>
      <style>{`
        .offre-carte { transition: box-shadow .2s ease; }
        .offre-carte:hover { box-shadow: 0 6px 18px rgba(55,48,163,0.15); }
        .offres-grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 16px; }
        .bandeau-vignettes { display: flex; gap: 12px; flex-wrap: wrap; }
        @media (max-width: 600px) { .bandeau-titre { font-size: 26px !important; } }
      `}</style>

      <section style={styles.bandeau}>
        <div style={styles.bandeauGauche}>
          <h1 className="bandeau-titre" style={styles.bandeauTitre}>
            Les offres du jour
          </h1>
          <p style={styles.bandeauSousTitre}>
            Une sélection de produits à prix doux, renouvelée régulièrement.
          </p>

          {vedettes.length > 0 && (
            <div className="bandeau-vignettes">
              {vedettes.map((p, i) => (
                <VignettePromo key={p.id} produit={p} fond={fonds[i % fonds.length]} />
              ))}
            </div>
          )}
        </div>
      </section>


      <div style={styles.bande}>
        Découvrez tous nos produits ci-dessous
      </div>


      <section style={styles.section}>
        <h2 style={styles.sectionTitre}>Offres du jour</h2>

        {produits.length === 0 ? (
          <p style={styles.vide}>Aucun produit disponible pour le moment.</p>
        ) : (
          <div className="offres-grille">
            {produits.map((p) => (
           <CarteOffre key={p.id} produit={p} onAddToCart={ajouterAuPanier} />

            ))}
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  bandeau: { backgroundColor: '#3730A3', borderRadius: 14, padding: '32px 28px', color: 'white', borderBottom: '6px solid #10B981' },
 bandeauGauche: {
   width: '100%',
   maxWidth: 'none',
   boxSizing: 'border-box',
 },
  bandeauTitre: { margin: '0 0 8px 0', fontSize: 40, fontWeight: 800, lineHeight: 1.1, color: '#C7D2FE' },
  bandeauSousTitre: { margin: '0 0 24px 0', fontSize: 16, color: '#C7D2FE' },

  vignette: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 10,
    minWidth: 0,
    flex: '1 1 0',
    maxWidth: 'none',
    boxSizing: 'border-box',
  },

  vignetteTexte: {
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
    minWidth: 0,
    flex: '0 1 40%',
    overflow: 'hidden',
  },
  vignetteNom: { color: '#3730A3', fontWeight: 700, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  vignettePrix: { backgroundColor: '#333', color: 'white', fontWeight: 700, fontSize: 14, padding: '4px 10px', borderRadius: 4, alignSelf: 'flex-start' },

  bande: { backgroundColor: '#f4f4f4', textAlign: 'center', padding: '12px', margin: '16px 0', fontSize: 14, color: '#444', borderRadius: 8 },

  section: { padding: '8px 0 24px 0' },
  sectionTitre: { textAlign: 'center', fontSize: 28, color: '#1e293b', margin: '8px 0 20px 0' },
  vide: { textAlign: 'center', color: '#64748b' },

  carte: { backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, display: 'flex', flexDirection: 'column', gap: 6 },
  carteImage: { display: 'flex', justifyContent: 'center', backgroundColor: '#f8fafc', borderRadius: 8, padding: 8 },
  carteNom: { fontSize: 15, color: '#1e293b', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  cartePrix: { fontSize: 18, fontWeight: 800, color: '#e11d2e' },
  carteBtn: { marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', border: 'none', borderRadius: 6, backgroundColor: '#10B981', color: '#064E3B', fontWeight: 700, cursor: 'pointer' },
  carteEntete: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  carteInfoBtn: { border: 'none', background: 'transparent', color: '#3730A3', cursor: 'pointer', padding: 4, borderRadius: 6, display: 'flex', flexShrink: 0 },
  carteDescription: { fontSize: 13, color: '#475569', backgroundColor: '#f8fafc', borderRadius: 6, padding: 8, lineHeight: 1.4, maxHeight: 90, overflowY: 'auto' },
};
//#F97316 orange foncée  #EC4899  rose foncée  #FDBA74  orange clair  verte/mennthe  #10B981

export default Home;