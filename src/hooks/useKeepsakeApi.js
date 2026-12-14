import { useCallback } from "react";

import { getAuthSession } from "../data/sessionStorage";
import {
  claimKeepsakeWithApi,
  createKeepsakeWithApi,
  deleteKeepsakeWithApi,
  getFlowerWithApi,
  getKeepsakePlantedStatusWithApi,
  getKeepsakeWithApi,
  getKeepsakeStatsWithApi,
  increaseKeepsakeGrowthStageWithApi,
  listFlowersWithApi,
  listKeepsakesWithApi,
  moveKeepsakeWithApi,
  plantKeepsakeWithApi,
  setKeepsakeFavoriteWithApi,
  unplantKeepsakeWithApi,
} from "../services/authApi";

export default function useKeepsakeApi() {
  const withSession = useCallback(async (action) => {
    const session = await getAuthSession();
    if (!session?.token) {
      throw new Error("Inicia sesión para actualizar tus recuerdos.");
    }
    return action(session.token);
  }, []);

  const claimKeepsake = useCallback(
    (claimToken) => withSession((token) => claimKeepsakeWithApi(token, claimToken)),
    [withSession],
  );
  const createKeepsake = useCallback(
    (details) => withSession((token) => createKeepsakeWithApi(token, details)),
    [withSession],
  );
  const deleteKeepsake = useCallback(
    (keepsakeId) => withSession((token) => deleteKeepsakeWithApi(token, keepsakeId)),
    [withSession],
  );
  const getKeepsake = useCallback(
    (keepsakeId) => withSession((token) => getKeepsakeWithApi(token, keepsakeId)),
    [withSession],
  );
  const increaseKeepsakeGrowthStage = useCallback(
    (keepsakeId) =>
      withSession((token) =>
        increaseKeepsakeGrowthStageWithApi(token, keepsakeId),
      ),
    [withSession],
  );
  const getKeepsakePlantedStatus = useCallback(
    (keepsakeId) =>
      withSession((token) =>
        getKeepsakePlantedStatusWithApi(token, keepsakeId),
      ),
    [withSession],
  );
  const getFlower = useCallback((slug) => getFlowerWithApi(slug), []);
  const getKeepsakeStats = useCallback(
    () => withSession((token) => getKeepsakeStatsWithApi(token)),
    [withSession],
  );
  const listKeepsakes = useCallback(
    (filters) => withSession((token) => listKeepsakesWithApi(token, filters)),
    [withSession],
  );
  const listFlowers = useCallback(() => listFlowersWithApi(), []);
  const plantKeepsake = useCallback(
    (keepsakeId, slot) =>
      withSession((token) => plantKeepsakeWithApi(token, keepsakeId, slot)),
    [withSession],
  );
  const moveKeepsake = useCallback(
    (keepsakeId, location) =>
      withSession((token) => moveKeepsakeWithApi(token, keepsakeId, location)),
    [withSession],
  );
  const setKeepsakeFavorite = useCallback(
    (keepsakeId, favorite) =>
      withSession((token) =>
        setKeepsakeFavoriteWithApi(token, keepsakeId, favorite),
      ),
    [withSession],
  );
  const unplantKeepsake = useCallback(
    (keepsakeId) =>
      withSession((token) => unplantKeepsakeWithApi(token, keepsakeId)),
    [withSession],
  );

  return {
    claimKeepsake,
    createKeepsake,
    deleteKeepsake,
    getFlower,
    getKeepsake,
    getKeepsakePlantedStatus,
    getKeepsakeStats,
    increaseKeepsakeGrowthStage,
    listKeepsakes,
    listFlowers,
    plantKeepsake,
    moveKeepsake,
    setKeepsakeFavorite,
    unplantKeepsake,
  };
}
