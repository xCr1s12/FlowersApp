import { useEffect, useState } from "react";

import useLikeApi from "./useLikeApi";

export default function useRankingPosition(userId) {
  const { getRankingPosition } = useLikeApi();
  const [result, setResult] = useState({
    userId: null,
    position: null,
    loading: false,
    error: null,
  });
  const validUserId = Boolean(
    userId && /^[0-9a-fA-F]{24}$/.test(userId),
  );

  useEffect(() => {
    let active = true;
    if (!validUserId) return undefined;
    getRankingPosition(userId)
      .then((result) => {
        if (active) {
          setResult({
            userId,
            position: result,
            loading: false,
            error: null,
          });
        }
      })
      .catch((loadError) => {
        if (active) {
          setResult({
            userId,
            position: null,
            loading: false,
            error:
              loadError instanceof Error
                ? loadError.message
                : "No se pudo cargar la posición del ranking.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [getRankingPosition, userId, validUserId]);

  const isCurrent = validUserId && result.userId === userId;
  return {
    position: isCurrent ? result.position : null,
    loading: validUserId && !isCurrent,
    error: isCurrent ? result.error : null,
  };
}
