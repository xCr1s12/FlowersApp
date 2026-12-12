import { useCallback } from "react";

import {
  changeEmailWithApi,
  changePasswordWithApi,
  gainXpWithApi,
  loginWithApi,
  registerWithApi,
  updatePreferencesWithApi,
  updateProfileWithApi,
} from "../services/authApi";
import { getAuthSession, updateAuthSession } from "../data/sessionStorage";

export default function useAuthApi() {
  const withSession = useCallback(async (action) => {
    const session = await getAuthSession();
    if (!session?.token) {
      throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
    }
    return action(session);
  }, []);
  const login = useCallback(
    (identifier, password) => loginWithApi(identifier, password),
    [],
  );
  const register = useCallback((details) => registerWithApi(details), []);
  const updateProfile = useCallback(
    (profile) =>
      withSession(async (session) => {
        const user = await updateProfileWithApi(session.token, profile);
        await updateAuthSession({ ...session, user });
        return user;
      }),
    [withSession],
  );
  const updatePreferences = useCallback(
    (preferences) =>
      withSession(async (session) => {
        const user = await updatePreferencesWithApi(session.token, preferences);
        await updateAuthSession({ ...session, user });
        return user;
      }),
    [withSession],
  );
  const changeEmail = useCallback(
    (details) =>
      withSession(async (session) => {
        const user = await changeEmailWithApi(session.token, details);
        await updateAuthSession({ ...session, user });
        return user;
      }),
    [withSession],
  );
  const changePassword = useCallback(
    (details) =>
      withSession((session) =>
        changePasswordWithApi(session.token, details),
      ),
    [withSession],
  );
  const gainXp = useCallback(
    (amount) =>
      withSession((session) => gainXpWithApi(session.token, amount)),
    [withSession],
  );

  return {
    login,
    register,
    updateProfile,
    updatePreferences,
    changeEmail,
    changePassword,
    gainXp,
  };
}
