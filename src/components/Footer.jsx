import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';

// Les logos de marques (Facebook, Instagram, Twitter) ont été retirés des versions récentes de
// lucide-react : on les dessine ici directement, sans installer de bibliothèque en plus.
function IconeSvg({ size = 18, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const Facebook = ({ size }) => (
  <IconeSvg size={size}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </IconeSvg>
);

const Instagram = ({ size }) => (
  <IconeSvg size={size}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </IconeSvg>
);

const Twitter = ({ size }) => (
  <IconeSvg size={size}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </IconeSvg>
);

function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>

        {/* Présentation */}
        <div style={styles.section}>
          <h2 style={styles.logo}>
            E-Commerce<span style={styles.dot}>.</span>
          </h2>

          <p style={styles.description}>
            Tout ce dont vous avez besoin, au même endroit.
            Découvrez nos produits, profitez de nos offres et
            faites vos achats en toute simplicité.
          </p>

          <div style={styles.socials}>
            <div style={styles.socialIcon}><Facebook size={18} /></div>
            <div style={styles.socialIcon}><Instagram size={18} /></div>
            <div style={styles.socialIcon}><Twitter size={18} /></div>
          </div>
        </div>

        {/* Navigation */}
        <div style={styles.section}>
          <h3 style={styles.title}>Découvrir</h3>

          <ul style={styles.list}>
            <li style={styles.listItem}>Accueil</li>
            <li style={styles.listItem}>Nos produits</li>
            <li style={styles.listItem}>Catégories</li>
            <li style={styles.listItem}>Nos meilleures offres</li>
          </ul>
        </div>

        {/* Services */}
        <div style={styles.section}>
          <h3 style={styles.title}>Nos services</h3>

          <ul style={styles.list}>
            <li style={styles.listItem}>Livraison rapide</li>
            <li style={styles.listItem}>Paiement sécurisé</li>
            <li style={styles.listItem}>Retour des produits</li>
            <li style={styles.listItem}>Assistance client</li>
          </ul>
        </div>

        {/* Contact */}
        <div style={styles.section}>
          <h3 style={styles.title}>Besoin d'aide ?</h3>

          <p style={styles.contact}>
            <Mail size={17} />
            support@ecommerce.com
          </p>

          <p style={styles.contact}>
            <Phone size={17} />
            +237 000 000 000
          </p>

          <p style={styles.contact}>
            <MapPin size={17} />
            Cameroun
          </p>
        </div>

      </div>

      {/* Newsletter */}
      <div style={styles.newsletter}>
        <div>
          <h3 style={styles.newsletterTitle}>
            Restez informé de nos nouveautés !
          </h3>

          <p style={styles.newsletterText}>
            Recevez nos meilleures offres directement dans votre boîte mail.
          </p>
        </div>

        <div style={styles.subscribe}>
          <input
            type="email"
            placeholder="Votre adresse email"
            style={styles.input}
          />

          <button style={styles.button}>
            S'inscrire
          </button>
        </div>
      </div>

      {/* Bottom */}
      <div style={styles.bottomBar}>
        <p>
          © {new Date().getFullYear()} E-Commerce. Tous droits réservés.
        </p>

        <div style={styles.bottomLinks}>
          <span>Politique de confidentialité</span>
          <span>Conditions d'utilisation</span>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    backgroundColor: '#ffffff',
    color: '#64748b',
    marginTop: '60px',
    borderTop: '1px solid #e5e7eb',
  },

  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '55px 25px 35px',
    display: 'flex',
    justifyContent: 'space-between',
    gap: '45px',
    flexWrap: 'wrap',
  },

  section: {
    flex: '1',
    minWidth: '190px',
  },

  logo: {
    margin: '0 0 15px',
    color: '#111827',
    fontSize: '25px',
    fontWeight: '700',
  },

  dot: {
    color: '#059669',
  },

  description: {
    lineHeight: '1.7',
    fontSize: '14px',
    maxWidth: '280px',
    marginBottom: '20px',
  },

  title: {
    color: '#111827',
    fontSize: '16px',
    marginBottom: '18px',
    fontWeight: '600',
  },

  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },

  listItem: {
    marginBottom: '12px',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'color 0.2s',
  },

  socials: {
    display: 'flex',
    gap: '10px',
  },

  socialIcon: {
    width: '35px',
    height: '35px',
    borderRadius: '50%',
    backgroundColor: '#E0E7FF',
    color: '#3730A3',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },

  contact: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    fontSize: '14px',
    marginBottom: '13px',
  },

  newsletter: {
    maxWidth: '1150px',
    margin: '0 auto',
    padding: '25px',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '25px',
    flexWrap: 'wrap',
  },

  newsletterTitle: {
    color: '#111827',
    margin: '0 0 7px',
    fontSize: '17px',
  },

  newsletterText: {
    margin: 0,
    fontSize: '13px',
  },

  subscribe: {
    display: 'flex',
    gap: '8px',
  },

  input: {
    width: '230px',
    padding: '11px 14px',
    border: '1px solid #d1d5db',
    borderRadius: '7px',
    outline: 'none',
    fontSize: '13px',
  },

  button: {
    backgroundColor: '#3730A3',
    color: '#ffffff',
    border: 'none',
    padding: '11px 18px',
    borderRadius: '7px',
    cursor: 'pointer',
    fontWeight: '600',
  },

  bottomBar: {
    maxWidth: '1200px',
    margin: '30px auto 0',
    padding: '20px 25px',
    borderTop: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '15px',
    flexWrap: 'wrap',
    fontSize: '12px',
  },

  bottomLinks: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
  },
};

export default Footer;