import { useCallback } from "react";

import {
  claimKeepsakeWithApi,
  getKeepsakeStatsWithApi,
  listFlowersWithApi,
  listKeepsakesWithApi,
  moveKeepsakeWithApi,
  plantKeepsakeWithApi,
  setKeepsakeFavoriteWithApi,
} from "../services/authApi";

export default function useKeepsakeApi() {
  const claimKeepsake = useCallback(
    (token, claimToken) => claimKeepsakeWithApi(token, claimToken),
    [],
  );
  const listKeepsakes = useCallback(
    (token, filters) => listKeepsakesWithApi(token, filters),
    [],
  );
  const getKeepsakeStats = useCallback(
    (token) => getKeepsakeStatsWithApi(token),
    [],
  );
  const listFlowers = useCallback(() => listFlowersWithApi(), []);
  const plantKeepsake = useCallback(
    (token, keepsakeId, slot) =>
      plantKeepsakeWithApi(token, keepsakeId, slot),
    [],
  );
  const moveKeepsake = useCallback(
    (token, keepsakeId, location) =>
      moveKeepsakeWithApi(token, keepsakeId, location),
    [],
  );
  const setKeepsakeFavorite = useCallback(
    (token, keepsakeId, favorite) =>
      setKeepsakeFavoriteWithApi(token, keepsakeId, favorite),
    [],
  );

  return {
    claimKeepsake,
    getKeepsakeStats,
    listKeepsakes,
    listFlowers,
    plantKeepsake,
    moveKeepsake,
    setKeepsakeFavorite,
  };
}
