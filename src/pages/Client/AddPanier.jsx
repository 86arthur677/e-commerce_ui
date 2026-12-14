import React, {useEffect, useState } from "react";

function Paniere() {
  const [nombre, setNombre] = useState(3);
  const [produit,setProduit] = useState([]);
  const [nom,setNom] = useState("");
  const [prix, setPrix] = useState("");


  useEffect(()=>{
      fetch("http://localhost:9090/api/produits")
      .then((res) => res.json())
      .then((data)=>setProduit(data));

      },[])

  return (
    <div>

      <p>Articles : {nombre}</p>
      <button onClick={() =>{if(nombre === 3) {setNombre(nombre + 1)};}}>Ajouter</button>
      <button onClick={() =>{if(nombre >0) {setNombre(nombre - 1)};}}>Retirer</button>

              <table>
                  <thead>
                      <tr>
                          <th>Nom</th>
                          <th>Prix</th>
                      </tr>
                  </thead>
                  <tbody>
                      {produit.map((p)=>(
                         <tr key={p.id}>
                          <td>{p.nom}</td>
                          <td>{p.prix} fcfa</td>

                         </tr>

                      ))}
                  </tbody>
              </table>
    </div>
  );
}

export default Paniere;