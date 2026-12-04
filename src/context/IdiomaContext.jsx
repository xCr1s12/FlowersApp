import React, { createContext, useContext, useState } from "react";

const idiomas = [
  {
    codigo: "es",
    nombre: "Español",
    titulo: "ESPAÑOL",
    descripcion: "Español · ES",
  },
  {
    codigo: "en",
    nombre: "English",
    titulo: "ENGLISH",
    descripcion: "Inglés · EN",
  },
  {
    codigo: "it",
    nombre: "Italiano",
    titulo: "ITALIANO",
    descripcion: "Italiano · IT",
  },
];

const IdiomaContext = createContext(null);

export function IdiomaProvider({ children }) {
  const [idioma, setIdioma] = useState(idiomas[0]);

  return (
    <IdiomaContext.Provider value={{ idioma, setIdioma }}>
      {children}
    </IdiomaContext.Provider>
  );
}

export function useIdioma() {
  const context = useContext(IdiomaContext);

  if (!context) {
    throw new Error("useIdioma debe usarse dentro de IdiomaProvider.");
  }

  return context;
}

export { idiomas };
