import { Link } from 'react-router-dom';

export default function PaiementTermine() {
  return (
    <div style={{ maxWidth: 600, margin: '40px auto', textAlign: 'center' }}>
      <h2 style={{ color: '#3730A3' }}>Merci !</h2>
      <p>Nous vérifions votre paiement. Vous recevrez une confirmation sous peu.</p>
      <Link to="/" style={{ color: '#3730A3', fontWeight: 600, textDecoration: 'none' }}>
        Continuer mes achats
      </Link>
    </div>
  );
}