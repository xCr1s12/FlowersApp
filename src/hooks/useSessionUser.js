import { useCallback, useEffect, useState } from "react";

import { getAuthSession } from "../data/sessionStorage";

export default function useSessionUser() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const session = await getAuthSession();
      if (!session?.user) {
        throw new Error("Inicia sesión para consultar tu perfil.");
      }
      setUser(session.user);
      return session.user;
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "No se pudo cargar el perfil.";
      setError(message);
      throw loadError;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const loadUser = async () => {
      try {
        const session = await getAuthSession();
        if (active) {
          setUser(session?.user ?? null);
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "No se pudo cargar el perfil.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadUser();
    return () => {
      active = false;
    };
  }, []);

  return { user, loading, error, reload };
}
