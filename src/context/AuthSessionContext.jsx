import { createContext, useContext } from "react";

const AuthSessionContext = createContext(null);

export function useAuthSession() {
  const context = useContext(AuthSessionContext);
  if (!context) {
    throw new Error("useAuthSession debe usarse dentro de AuthSessionContext.");
  }
  return context;
}

export default AuthSessionContext;
