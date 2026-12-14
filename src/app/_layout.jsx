import { useEffect, useState } from "react";
import {
  useFonts,
  PixelifySans_400Regular,
  PixelifySans_600SemiBold,
  PixelifySans_700Bold,
} from "@expo-google-fonts/pixelify-sans";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { IdiomaProvider, idiomas } from "../context/IdiomaContext";
import AuthSessionContext from "../context/AuthSessionContext";
import { getAuthSession, updateAuthSession } from "../data/sessionStorage";
import { getCurrentUserWithApi } from "../services/authApi";
import i18n from "../i18n";

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: "login",
};

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PixelifySans_400Regular,
    PixelifySans_600SemiBold,
    PixelifySans_700Bold,
  });
  const [startupDataLoaded, setStartupDataLoaded] = useState(false);
  const [session, setSession] = useState(null);

  useEffect(() => {
    let active = true;

    const preloadUserPreferences = async () => {
      try {
        let session = await getAuthSession();
        if (session?.token) {
          try {
            const user = await getCurrentUserWithApi(session.token);
            session = { ...session, user };
            await updateAuthSession(session);
          } catch (error) {
            console.warn(
              "No se pudo actualizar el perfil al iniciar; se usará la sesión guardada.",
              error,
            );
          }
        }

        const languageCode = session?.user?.preferences?.language;
        if (active) {
          setSession(session);
        }
        const language = idiomas.find((item) => item.codigo === languageCode);
        if (language) {
          await i18n.changeLanguage(language.codigo);
        }
      } catch (error) {
        console.error("No se pudieron precargar los datos del usuario.", error);
      } finally {
        if (active) {
          setStartupDataLoaded(true);
        }
      }
    };

    void preloadUserPreferences();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (fontsLoaded && startupDataLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, startupDataLoaded]);

  if (!fontsLoaded || !startupDataLoaded) {
    return null;
  }

  return (
    <AuthSessionContext.Provider value={{ session, setSession }}>
      <IdiomaProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!session?.token}>
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
          </Stack.Protected>
          <Stack.Protected guard={Boolean(session?.token)}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="notificacion-sistema" />
            <Stack.Screen name="notificaciones" />
            <Stack.Screen name="perfil-publico/[id]" />
          </Stack.Protected>
        </Stack>
      </IdiomaProvider>
    </AuthSessionContext.Provider>
  );
}