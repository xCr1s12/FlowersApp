import { useMemo } from "react";

import useAppData from "../context/AppDataContext";

export default function useInventario() {
  const {
    recuerdos: recuerdosApi,
    flores,
    inicializado,
    refrescando,
    error,
    recargar,
  } = useAppData();

  const recuerdos = useMemo(() => {
    const flowersById = new Map(
      flores.map((flower) => [String(flower._id ?? flower.id), flower]),
    );

    return recuerdosApi.map((keepsake) => {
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
        senderAvatarId: keepsake.sender?.avatarId,
        favorite: keepsake.favorite === true,
        growthStage: keepsake.growthStage,
        location: keepsake.location,
        enHogar: keepsake.location === "home",
        enJardin: keepsake.location === "garden",
        image: flower?.imageUrl ? { uri: flower.imageUrl } : undefined,
        imageResizeMode: flower?.imageResizeMode ?? "contain",
        accent: flower?.accentColor,
      };
    });
  }, [flores, recuerdosApi]);

  return {
    recuerdos,
    refrescando,
    error,
    inicializado,
    recargar,
  };
}
