import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import { getAuthSession } from "../data/sessionStorage";
import useKeepsakeApi from "./useKeepsakeApi";

export default function useInventario() {
  const { listFlowers, listKeepsakes } = useKeepsakeApi();
  const [recuerdos, setRecuerdos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  const cargar = useCallback(
    async ({ pullToRefresh = false } = {}) => {
      const currentRequestId = ++requestId.current;
      setRefrescando(pullToRefresh);
      setCargando(!pullToRefresh);
      if (!pullToRefresh) setRecuerdos([]);
      setError(null);

      try {
        const session = await getAuthSession();
        if (!session) {
          throw new Error("Inicia sesión para cargar tu inventario.");
        }

        const [keepsakes, flowers] = await Promise.all([
          listKeepsakes(session.token),
          listFlowers(),
        ]);
        const flowersById = new Map(
          flowers.map((flower) => [String(flower._id ?? flower.id), flower]),
        );
        const mappedKeepsakes = keepsakes.map((keepsake) => {
          const flowerId =
            typeof keepsake.flowerId === "object"
              ? keepsake.flowerId?._id ?? keepsake.flowerId?.id
              : keepsake.flowerId;
          const flower = flowersById.get(String(flowerId));

          return {
            id: keepsake._id ?? keepsake.id,
            title: keepsake.titleSnapshot,
            date: keepsake.receivedAt
              ? new Date(keepsake.receivedAt).toLocaleDateString("es")
              : "",
            text: keepsake.message ?? "",
            message: keepsake.message ?? "",
            senderName: keepsake.sender?.displayName ?? "",
            favorite: keepsake.favorite === true,
            location: keepsake.location,
            enHogar: keepsake.location === "home",
            enJardin: keepsake.location === "garden",
            image: flower?.imageUrl ? { uri: flower.imageUrl } : undefined,
            imageResizeMode: flower?.imageResizeMode ?? "contain",
            accent: flower?.accentColor,
          };
        });

        if (requestId.current === currentRequestId) {
          setRecuerdos(mappedKeepsakes);
        }
      } catch (loadError) {
        if (requestId.current === currentRequestId) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "No se pudo cargar el inventario. Inténtalo nuevamente.",
          );
          if (!pullToRefresh) setRecuerdos([]);
        }
      } finally {
        if (requestId.current === currentRequestId) {
          setCargando(false);
          setRefrescando(false);
        }
      }
    },
    [listFlowers, listKeepsakes],
  );

  const cancelarCarga = useCallback(() => {
    requestId.current += 1;
  }, []);

  const limpiarError = useCallback(() => {
    setError(null);
  }, []);

  const recargar = useCallback(
    () => cargar({ pullToRefresh: true }),
    [cargar],
  );

  useFocusEffect(
    useCallback(() => {
      void cargar();
      return cancelarCarga;
    }, [cancelarCarga, cargar]),
  );

  return { recuerdos, cargando, refrescando, error, recargar, limpiarError };
}
