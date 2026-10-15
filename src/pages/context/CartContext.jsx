import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // Le panier est lu dans le localStorage au démarrage : il survit au rechargement de la page
  const [articles, setArticles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('panier')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('panier', JSON.stringify(articles));
  }, [articles]);

  const ajouter = (produit) => {
    setArticles((prev) => {
      const existant = prev.find((a) => a.id === produit.id);
      if (existant) {
        if (existant.quantite >= produit.stock) return prev; // jamais plus que le stock
        return prev.map((a) => (a.id === produit.id ? { ...a, quantite: a.quantite + 1 } : a));
      }
      if (produit.stock < 1) return prev; // produit épuisé
      return [
        ...prev,
        {
          id: produit.id,
          nom: produit.Nom || produit.nom,
          prix: produit.prix,
          image: produit.image,
          stock: produit.stock,
          quantite: 1,
        },
      ];
    });
  };

  const changerQuantite = (id, quantite) =>
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, quantite: Math.max(1, Math.min(quantite, a.stock)) } : a))
    );

  const retirer = (id) => setArticles((prev) => prev.filter((a) => a.id !== id));
  const vider = () => setArticles([]);

  const total = articles.reduce((somme, a) => somme + a.prix * a.quantite, 0);
  const nombre = articles.reduce((somme, a) => somme + a.quantite, 0);

  return (
    <CartContext.Provider value={{ articles, ajouter, changerQuantite, retirer, vider, total, nombre }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);