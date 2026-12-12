import React, { useCallback, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect, useRouter } from "expo-router";

import Aviso from "../../components/Aviso";
import StatusBarBackground from "../../components/StatusBarBackground";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import FondoDestellos from "../../components/FondoDestellos";
import BackButton from "../../components/navigation/BackButton";
import { Colores, EstilosTexto, fuentePixelBold } from "../../constants/tema";
import { ToggleRow, LinkRow} from "../../components/ajustes";
import { idiomas, useIdioma } from "../../context/IdiomaContext";
import useAuthApi from "../../hooks/useAuthApi";
import useSessionUser from "../../hooks/useSessionUser";

const defaultPreferences = {
  language: "es",
  notificationsEnabled: true,
  soundsEnabled: true,
  ambienceEnabled: false,
};
function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Inténtalo nuevamente.";
}

export default function AjustesScreen() {
  const router = useRouter();
  const { updatePreferences } = useAuthApi();
  const { reload: reloadUser } = useSessionUser();
  const { idioma, setIdioma } = useIdioma();
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [loadingPreferences, setLoadingPreferences] = useState(true);
  const [savingPreference, setSavingPreference] = useState(false);
  const [notice, setNotice] = useState(null);
  const savedPreferences = useRef(defaultPreferences);
  const ultimaCargaRef = useRef(0);

  const loadPreferences = useCallback(async (isActive = () => true) => {
    setNotice(null);
    setLoadingPreferences(true);
    try {
      const currentUser = await reloadUser();
      if (!currentUser || typeof currentUser !== "object") {
        throw new Error("No se encontró el usuario de la sesión.");
      }

      if (!isActive()) return;

      const loadedPreferences = {
        ...defaultPreferences,
        ...currentUser.preferences,
      };
      savedPreferences.current = loadedPreferences;
      setPreferences(loadedPreferences);
      const selectedLanguage = idiomas.find(
        (option) =>
          option.codigo === (currentUser.preferences?.language ?? "es"),
      );
      if (selectedLanguage) {
        setIdioma(selectedLanguage);
      }
      return true;
    } catch (error) {
      if (isActive()) {
        setNotice({ message: getErrorMessage(error), action: "load" });
      }
      return false;
    } finally {
      if (isActive()) setLoadingPreferences(false);
    }
  }, [reloadUser, setIdioma]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const task = requestIdleCallback(() => {
        const ahora = Date.now();
        if (
          ultimaCargaRef.current !== 0 &&
          ahora - ultimaCargaRef.current < 30_000
        ) {
          return;
        }

        void loadPreferences(() => active).then((exito) => {
          if (exito && active) {
            ultimaCargaRef.current = Date.now();
          }
        });
      });

      return () => {
        active = false;
        cancelIdleCallback(task);
        setNotice(null);
        setPreferences(savedPreferences.current);
      };
    }, [loadPreferences]),
  );

  const updatePreference = async (preference, value) => {
    if (savingPreference || loadingPreferences) return;
    setSavingPreference(true);
    setNotice(null);
    try {
      const user = await updatePreferences({
        [preference]: value,
      });
      const updatedPreferences = {
        ...defaultPreferences,
        ...user.preferences,
      };
      savedPreferences.current = updatedPreferences;
      setPreferences(updatedPreferences);
      setNotice(null);

    } catch (error) {
      setPreferences(savedPreferences.current);
      setNotice({ message: getErrorMessage(error), preference, value });
    } finally {
      setSavingPreference(false);
    }
  };

  const cancelNotice = () => {
    setPreferences(savedPreferences.current);
    setNotice(null);
  };

  const retryNotice = () => {
    if (!notice) return;
    if (notice.action === "load") {
      void loadPreferences();
      return;
    }
    setNotice(null);
    void updatePreference(notice.preference, notice.value);
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.content}>
          <FondoDestellos />
          <BackButton
            accessibilityLabel="Volver al perfil"
            label="VOLVER AL PERFIL"
            onPress={() => router.push("/perfil")}
          />

          <Text style={styles.heading}>AJUSTES</Text>
          <DivisorDecorativo width={238} height={14} />

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>PREFERENCIAS</Text>
            <View style={styles.card}>
              <ToggleRow
                label="NOTIFICACIONES"
                value={preferences.notificationsEnabled}
                onPress={() =>
                  void updatePreference(
                    "notificationsEnabled",
                    !preferences.notificationsEnabled,
                  )
                }
                disabled={loadingPreferences || savingPreference}
              />
              <ToggleRow
                label="SONIDOS"
                value={preferences.soundsEnabled}
                onPress={() =>
                  void updatePreference("soundsEnabled", !preferences.soundsEnabled)
                }
                disabled={loadingPreferences || savingPreference}
              />
              <ToggleRow
                label="MÚSICA AMBIENTE"
                value={preferences.ambienceEnabled}
                onPress={() =>
                  void updatePreference("ambienceEnabled", !preferences.ambienceEnabled)
                }
                disabled={loadingPreferences || savingPreference}
                last
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>CUENTA</Text>
            <View style={styles.card}>
              <LinkRow
                label="IDIOMA"
                value={idioma.nombre}
                onPress={() => router.push("/perfil/idioma")}
              />
              <LinkRow
                label="CAMBIAR CONTRASEÑA"
                onPress={() => router.push("/perfil/cambiar-contrasena")}
              />
              <LinkRow
                label="TÉRMINOS Y PRIVACIDAD"
                onPress={() => router.push("/perfil/terminosYprivacidad")}
              />
              <LinkRow
                label="AYUDA"
                last
                onPress={() => router.push("/perfil/ayuda")}
              />
            </View>
          </View>

          <Text style={styles.version}>VERSIÓN 1.0.0</Text>
        </View>
      {notice ? (
        <View style={styles.noticeContainer}>
          <View style={styles.noticeCard}>
            <Aviso
              titulo={
                notice.action === "load"
                  ? "No se pudieron cargar los ajustes"
                  : "No se pudo guardar el ajuste"
              }
              cuerpo={notice.message}
              botones={[
                {
                  label: savingPreference
                    ? "REINTENTANDO..."
                    : "VOLVER A INTENTAR",
                  onPress: retryNotice,
                  disabled: savingPreference,
                },
                {
                  label: "CANCELAR",
                  onPress: cancelNotice,
                  variant: "neutral",
                  disabled: savingPreference,
                },
              ]}
            />
          </View>
        </View>
      ) : null}
      </SafeAreaView>
      <StatusBarBackground />
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    flex: 1,
    alignItems: "center",
    backgroundColor: Colores.fondo,
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 24,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    letterSpacing: 0.6,
    marginTop: 8,
    marginBottom: 8,
  },
  section: {
  
    alignSelf: "stretch",
    marginTop: 14,
  },
  sectionLabel: {
    ...EstilosTexto.subtitulo,
    textTransform: "none",
    color: Colores.marronTexto,
    marginBottom: 6,
  },
  card: {
    alignSelf: "stretch",
    backgroundColor: Colores.crema,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    minHeight: 52,
    width: "100%",
    flexDirection: "column",
    justifyContent: "space-between",
    paddingHorizontal: 14,
  },
  rowDivider: {
    borderBottomColor: Colores.navInactivo,
    borderBottomWidth: 1,
  },
  rowLabel: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    flexShrink: 1,
  },
  toggle: {
    width: 48,
    height: 26,
    alignItems: "flex-start",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderColor: Colores.marronOscuro,
    borderRadius: 2,
    borderWidth: 2,
    backgroundColor: Colores.superficie,
  },
  toggleOn: {
    alignItems: "flex-end",
    backgroundColor: Colores.verde,
  },
  toggleThumb: {
    width: 16,
    height: 16,
    borderColor: Colores.marronOscuro,
    borderRadius: 1,
    borderWidth: 1,
    backgroundColor: Colores.superficie,
  },
  toggleThumbOn: {
    backgroundColor: Colores.superficie,
  },
  linkRow: {
    justifyContent: "flex-start",
  },
  rowValue: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginLeft: "auto",
    marginRight: 8,
  },
  chevron: {
    color: Colores.marronTexto,
    fontFamily: fuentePixelBold,
    fontSize: 20,
    lineHeight: 22,
  },
  version: {
    ...EstilosTexto.meta,
    color: Colores.placeholder,
    marginTop: 14,
  },
  noticeContainer: {
    position: "absolute",
    top: 64,
    left: 24,
    right: 24,
    zIndex: 11,
    alignItems: "center",
  },
  noticeCard: {
    width: "100%",
    maxWidth: 340,
  },
});