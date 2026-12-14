import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import i18n from "../i18n";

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
  const [idioma, setIdiomaState] = useState(() => {
    const languageCode = i18n.language?.split("-")[0];
    return idiomas.find((language) => language.codigo === languageCode)
      ?? idiomas[0];
  });

  const setIdioma = useCallback(async (nextIdioma) => {
    await i18n.changeLanguage(nextIdioma.codigo);
    setIdiomaState(nextIdioma);
  }, []);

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

export const useContextIdioma = useIdioma;

export { idiomas };
