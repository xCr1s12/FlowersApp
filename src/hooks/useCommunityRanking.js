import { useCallback, useEffect, useState } from "react";

import useLikeApi from "./useLikeApi";

export default function useCommunityRanking(limit = 20) {
  const { getRanking, getRankingPosition } = useLikeApi();
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getRanking(limit);
      setRanking(result);
      return result;
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudo cargar el ranking.",
      );
      throw loadError;
    } finally {
      setLoading(false);
    }
  }, [getRanking, limit]);

  useEffect(() => {
    const loadRanking = async () => {
      try {
        await reload();
      } catch {
        setRanking([]);
      }
    };
    void loadRanking();
  }, [reload]);

  const getPosition = useCallback(
    (userId) => getRankingPosition(userId),
    [getRankingPosition],
  );

  return { ranking, loading, error, reload, getPosition };
}
