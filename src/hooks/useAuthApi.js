import { useCallback } from "react";

import {
  loginWithApi,
  registerWithApi,
  updatePreferencesWithApi,
  updateProfileWithApi,
} from "../services/authApi";

export default function useAuthApi() {
  const login = useCallback(
    (identifier, password) => loginWithApi(identifier, password),
    [],
  );
  const register = useCallback((details) => registerWithApi(details), []);
  const updateProfile = useCallback(
    (token, profile) => updateProfileWithApi(token, profile),
    [],
  );
  const updatePreferences = useCallback(
    (token, preferences) => updatePreferencesWithApi(token, preferences),
    [],
  );

  return { login, register, updateProfile, updatePreferences };
}
