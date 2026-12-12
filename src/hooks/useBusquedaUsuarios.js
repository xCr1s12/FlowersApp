import { useEffect, useState } from "react";

import { getAuthSession } from "../data/sessionStorage";
import { getUserByUsernameWithApi } from "../services/authApi";

export default function useBusquedaUsuarios(username) {
  const [resultado, setResultado] = useState({
    termino: "",
    usuario: null,
    buscando: false,
    error: null,
  });
  const termino = username.trim();

  useEffect(() => {
    let active = true;
    if (termino.length < 3) {
      return undefined;
    }

    const timeoutId = setTimeout(async () => {
      setResultado({ termino, usuario: null, buscando: true, error: null });
      try {
        const session = await getAuthSession();
        if (!session?.token) {
          throw new Error("Inicia sesión para buscar usuarios.");
        }

        const encontrado = await getUserByUsernameWithApi(
          session.token,
          termino,
        );
        if (active) {
          setResultado({
            termino,
            usuario: encontrado,
            buscando: false,
            error: null,
          });
        }
      } catch (searchError) {
        if (active) {
          setResultado({
            termino,
            usuario: null,
            buscando: false,
            error:
              searchError?.message === "Usuario no encontrado"
                ? null
                : searchError instanceof Error
                  ? searchError.message
                  : "No se pudo buscar el usuario.",
          });
        }
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [termino]);

  if (termino.length < 3 || resultado.termino !== termino) {
    return {
      usuario: null,
      buscando: termino.length >= 3,
      error: null,
    };
  }

  return resultado;
}
