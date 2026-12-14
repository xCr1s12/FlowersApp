import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { getAuthSession } from "../data/sessionStorage";
import useKeepsakeApi from "../hooks/useKeepsakeApi";
import useLikeApi from "../hooks/useLikeApi";

const AppDataContext = createContext(null);

function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : "No se pudieron cargar los datos. Inténtalo nuevamente.";
}

export function AppDataProvider({ children }) {
  const { listFlowers, listKeepsakes } = useKeepsakeApi();
  const { getReceivedCount } = useLikeApi();
  const [recuerdos, setRecuerdos] = useState([]);
  const [flores, setFlores] = useState([]);
  const [likesRecibidos, setLikesRecibidos] = useState(null);
  const [errorLikes, setErrorLikes] = useState(null);
  const [inicializado, setInicializado] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(null);
  const requestRef = useRef(null);

  const cargarDatos = useCallback(async () => {
    const session = await getAuthSession();
    if (!session) {
      throw new Error("Inicia sesión para cargar tus recuerdos.");
    }

    const [keepsakesResult, flowersResult, likesResult] = await Promise.allSettled([
      listKeepsakes(),
      listFlowers(),
      getReceivedCount(),
    ]);

    if (keepsakesResult.status === "rejected") {
      throw keepsakesResult.reason;
    }
    if (flowersResult.status === "rejected") {
      throw flowersResult.reason;
    }

    setRecuerdos(keepsakesResult.value);
    setFlores(flowersResult.value);
    if (likesResult.status === "fulfilled") {
      setLikesRecibidos(likesResult.value);
      setErrorLikes(null);
    } else {
      setLikesRecibidos(null);
      setErrorLikes(getErrorMessage(likesResult.reason));
    }
    setError(null);
  }, [getReceivedCount, listFlowers, listKeepsakes]);

  const cargarDatosCompartidos = useCallback(() => {
    if (requestRef.current) return requestRef.current;

    const request = cargarDatos().finally(() => {
      if (requestRef.current === request) requestRef.current = null;
    });
    requestRef.current = request;
    return request;
  }, [cargarDatos]);

  useEffect(() => {
    let active = true;

    const loadOnStartup = async () => {
      try {
        await cargarDatosCompartidos();
      } catch (loadError) {
        if (active) {
          const message = getErrorMessage(loadError);
          setError(message);
          setErrorLikes(message);
        }
      } finally {
        if (active) setInicializado(true);
      }
    };

    void loadOnStartup();
    return () => {
      active = false;
    };
  }, [cargarDatosCompartidos]);

  const recargar = useCallback(async () => {
    setRefrescando(true);
    try {
      await cargarDatosCompartidos();
      return true;
    } catch (loadError) {
      setError(getErrorMessage(loadError));
      return false;
    } finally {
      setRefrescando(false);
    }
  }, [cargarDatosCompartidos]);

  const actualizarRecuerdo = useCallback(
    (recuerdoActualizado, idAlternativo) => {
      const id =
        recuerdoActualizado?._id ?? recuerdoActualizado?.id ?? idAlternativo;
      if (id == null) return;

      const normalizado = {
        ...recuerdoActualizado,
        _id: recuerdoActualizado._id ?? id,
      };

      setRecuerdos((actuales) => {
        const index = actuales.findIndex(
          (recuerdo) =>
            String(recuerdo._id ?? recuerdo.id) === String(id),
        );
        if (index === -1) return [...actuales, normalizado];

        return actuales.map((recuerdo, currentIndex) =>
          currentIndex === index
            ? { ...recuerdo, ...normalizado }
            : recuerdo,
        );
      });
    },
    [],
  );

  const eliminarRecuerdo = useCallback((keepsakeId) => {
    setRecuerdos((actuales) =>
      actuales.filter(
        (recuerdo) =>
          String(recuerdo._id ?? recuerdo.id) !== String(keepsakeId),
      ),
    );
  }, []);

  const value = useMemo(
    () => ({
      recuerdos,
      flores,
      likesRecibidos,
      errorLikes,
      inicializado,
      refrescando,
      error,
      recargar,
      actualizarRecuerdo,
      eliminarRecuerdo,
    }),
    [
      actualizarRecuerdo,
      eliminarRecuerdo,
      error,
      errorLikes,
      flores,
      inicializado,
      likesRecibidos,
      recargar,
      recuerdos,
      refrescando,
    ],
  );

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

export default function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData debe usarse dentro de AppDataProvider.");
  }
  return context;
}
