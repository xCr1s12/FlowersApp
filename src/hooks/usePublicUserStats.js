import { useCallback, useEffect, useState } from "react";

import { getPublicUserStatsWithApi } from "../services/authApi";

export default function usePublicUserStats(username) {
  const [result, setResult] = useState({
    username: "",
    data: null,
    loading: false,
    error: null,
  });
  const normalizedUsername =
    typeof username === "string" ? username.trim() : "";

  const reload = useCallback(async () => {
    if (normalizedUsername.length < 3) {
      setResult({
        username: normalizedUsername,
        data: null,
        loading: false,
        error: null,
      });
      return null;
    }

    setResult((current) => ({
      ...current,
      username: normalizedUsername,
      loading: true,
      error: null,
    }));
    try {
      const data = await getPublicUserStatsWithApi(normalizedUsername);
      setResult({
        username: normalizedUsername,
        data,
        loading: false,
        error: null,
      });
      return data;
    } catch (loadError) {
      setResult({
        username: normalizedUsername,
        data: null,
        loading: false,
        error:
          loadError instanceof Error
            ? loadError.message
            : "No se pudieron cargar las estadísticas del perfil.",
      });
      throw loadError;
    }
  }, [normalizedUsername]);

  useEffect(() => {
    if (normalizedUsername.length < 3) {
      return undefined;
    }

    let active = true;
    getPublicUserStatsWithApi(normalizedUsername)
      .then((data) => {
        if (active) {
          setResult({
            username: normalizedUsername,
            data,
            loading: false,
            error: null,
          });
        }
      })
      .catch((loadError) => {
        if (active) {
          setResult({
            username: normalizedUsername,
            data: null,
            loading: false,
            error:
              loadError instanceof Error
                ? loadError.message
                : "No se pudieron cargar las estadísticas del perfil.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [normalizedUsername]);

  const isCurrentUsername = result.username === normalizedUsername;
  return {
    data: isCurrentUsername ? result.data : null,
    loading:
      normalizedUsername.length >= 3 &&
      (!isCurrentUsername || result.loading),
    error: isCurrentUsername ? result.error : null,
    reload,
  };
}
