import { useCallback } from "react";

import { getAuthSession } from "../data/sessionStorage";
import {
  createUserLikeWithApi,
  deleteLikeWithApi,
  deleteUserLikeWithApi,
  getReceivedLikeCountWithApi,
  getUserLikeStatusWithApi,
  getUserRankingPositionWithApi,
  getUserRankingWithApi,
} from "../services/authApi";

export default function useLikeApi() {
  const withSession = useCallback(async (action) => {
    const session = await getAuthSession();
    if (!session?.token) {
      throw new Error("Inicia sesión para consultar los me gusta.");
    }
    return action(session.token);
  }, []);

  const getReceivedCount = useCallback(
    () => withSession((token) => getReceivedLikeCountWithApi(token)),
    [withSession],
  );
  const getUserStatus = useCallback(
    (userId) =>
      withSession((token) => getUserLikeStatusWithApi(token, userId)),
    [withSession],
  );
  const createUserLike = useCallback(
    (userId) => withSession((token) => createUserLikeWithApi(token, userId)),
    [withSession],
  );
  const deleteUserLike = useCallback(
    (userId) => withSession((token) => deleteUserLikeWithApi(token, userId)),
    [withSession],
  );
  const deleteLike = useCallback(
    (likeId) => withSession((token) => deleteLikeWithApi(token, likeId)),
    [withSession],
  );
  const getRanking = useCallback(
    (limit) => getUserRankingWithApi(limit),
    [],
  );
  const getRankingPosition = useCallback(
    (userId) => getUserRankingPositionWithApi(userId),
    [],
  );

  return {
    getReceivedCount,
    getUserStatus,
    createUserLike,
    deleteUserLike,
    deleteLike,
    getRanking,
    getRankingPosition,
  };
}
