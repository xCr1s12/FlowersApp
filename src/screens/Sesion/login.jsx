import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import StatusBarBackground from "../../components/StatusBarBackground";
import Ojo from "../../assets/iconos-svg/formularios/ojo.svg";
import OjoCerrado from "../../assets/iconos-svg/formularios/ojo-cerrado.svg";
import CheckBlanco from "../../assets/iconos-svg/formularios/check-blanco.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import { Colores, EstilosTexto } from "../../constants/tema";
import DestellosAnimados from "../../components/DestellosAnimados";
import {
  clearAuthSession,
  getAuthSession,
  saveAuthSession,
  setTransientAuthSession,
} from "../../data/sessionStorage";
import { useAuthSession } from "../../context/AuthSessionContext";
import useAuthApi from "../../hooks/useAuthApi";

const destellosLogin = [
  { top: "2%", left: "9%" },
  { top: "7%", left: "84%" },
  { top: "13%", left: "48%" },
  { top: "18%", left: "93%" },
  { top: "24%", left: "3%" },
  { top: "29%", left: "70%" },
  { top: "35%", left: "27%" },
  { top: "41%", left: "78%" },
  { top: "47%", left: "12%" },
  { top: "53%", left: "55%" },
  { top: "59%", left: "90%" },
  { top: "65%", left: "34%" },
  { top: "71%", left: "69%" },
  { top: "77%", left: "17%" },
  { top: "83%", left: "55%" },
  { top: "88%", left: "8%" },
  { top: "93%", left: "73%" },
  { top: "98%", left: "37%" },
];

export default function LoginScreen() {
  const router = useRouter();
  const { t } = useTranslation("sesion");
  const { login } = useAuthApi();
  const { setSession } = useAuthSession();
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [recordarDispositivo, setRecordarDispositivo] = useState(true);
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [restaurandoSesion, setRestaurandoSesion] = useState(true);
  const [iniciandoSesion, setIniciandoSesion] = useState(false);

  useEffect(() => {
    let activa = true;

    const restaurarSesion = async () => {
      try {
        const session = await getAuthSession();
        if (!activa) {
          return;
        }

        if (session) {
          router.replace("/(tabs)");
        }
      } catch (error) {
        if (activa) {
          Alert.alert(
            t("login.restore_session_error_title"),
            error instanceof Error
              ? error.message
              : t("login.restore_session_error_fallback"),
          );
          try {
            await clearAuthSession();
          } catch (clearError) {
            Alert.alert(
              t("login.delete_saved_session_error_title"),
              clearError instanceof Error
                ? clearError.message
                : t("login.delete_saved_session_error_fallback"),
            );
          }
        }
      } finally {
        if (activa) {
          setRestaurandoSesion(false);
        }
      }
    };

    void restaurarSesion();
    return () => {
      activa = false;
    };
  }, [router, t]);

  const iniciarSesion = async () => {
    setIniciandoSesion(true);

    try {
      const session = await login(nombreUsuario, contrasena);

      try {
        if (recordarDispositivo) {
          await saveAuthSession(session);
        } else {
          await clearAuthSession();
          setTransientAuthSession(session);
        }
      } catch (error) {
        Alert.alert(
          t("login.save_session_error_title"),
          error instanceof Error
            ? error.message
            : t("login.save_session_error_fallback"),
        );
        return;
      }

      setSession(session);
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        t("login.login_error_title"),
        error instanceof Error
          ? error.message
          : t("login.login_error_fallback"),
      );
    } finally {
      setIniciandoSesion(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView
        className="flex-1"
        style={styles.safeArea}
        edges={["top", "bottom"]}
      >
        <View style={styles.page}>
          <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <DestellosAnimados positions={destellosLogin} />
            </View>
            <ScrollView
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
            >
          <View
            className="h-28 w-28 rounded-sm border"
            style={styles.logoFrame}
          >
            <Image
              source={require("../../assets/icon.png")}
              accessibilityLabel={t("login.logo_accessibility")}
              resizeMode="contain"
              style={styles.logo}
            />
          </View>
          <Text className="mt-2" style={styles.brand}>
            {t("login.brand")}
          </Text>
          <Text
            className="mt-1.5 text-center"
            style={styles.subtitle}
          >
            {t("login.subtitle")}
          </Text>
          <DivisorDecorativo width={170} height={10} />

          <View className="mt-6 w-full max-w-xs">
            <Text className="mb-1" style={styles.label}>
              {t("login.username_or_email")}
            </Text>
            <TextInput
              accessibilityLabel={t("login.username_or_email_accessibility")}
              autoCapitalize="none"
              autoComplete="username"
              placeholder={t("login.username_or_email_placeholder")}
              placeholderTextColor={Colores.placeholder}
              returnKeyType="next"
              className="h-11 rounded-sm border px-2.5"
              style={styles.input}
              value={nombreUsuario}
              onChangeText={setNombreUsuario}
            />

            <Text
              className="mb-1 mt-3"
              style={styles.label}
            >
              {t("login.password")}
            </Text>
            <View
              className="h-11 flex-row items-center rounded-sm border"
              style={styles.passwordInput}
            >
              <TextInput
                accessibilityLabel={t("login.password_accessibility")}
                autoComplete="current-password"
                placeholder={t("login.password_placeholder")}
                placeholderTextColor={Colores.placeholder}
                returnKeyType="done"
                secureTextEntry={!mostrarContrasena}
                className="h-full flex-1 px-2.5"
                style={styles.passwordTextInput}
                value={contrasena}
                onChangeText={setContrasena}
              />
              <Pressable
                accessibilityLabel={
                  mostrarContrasena
                    ? t("login.hide_password")
                    : t("login.show_password")
                }
                accessibilityRole="button"
                accessibilityState={{ selected: mostrarContrasena }}
                hitSlop={8}
                onPress={() => setMostrarContrasena((visible) => !visible)}
                className="h-full w-10 items-center justify-center active:opacity-[0.85]"
              >
                {mostrarContrasena ? (
                  <Ojo width={24} height={24} />
                ) : (
                  <OjoCerrado width={24} height={24} />
                )}
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: recordarDispositivo }}
              onPress={() =>
                setRecordarDispositivo((recordar) => !recordar)
              }
              className="min-h-9 flex-row items-center self-start gap-2 active:opacity-[0.85]"
            >
              <View
                style={[
                  styles.rememberCheckbox,
                  recordarDispositivo && styles.rememberCheckboxActive,
                ]}
              >
                {recordarDispositivo ? (
                  <CheckBlanco width={11} height={8} />
                ) : null}
              </View>
              <Text style={styles.rememberLabel}>
                {t("login.remember_device")}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={restaurandoSesion || iniciandoSesion}
              className="mt-0.5 h-11 items-center justify-center rounded-sm border active:opacity-[0.85]"
              style={styles.loginButton}
              onPress={iniciarSesion}
            >
              <Text style={styles.loginButtonLabel}>
                {iniciandoSesion ? t("login.connecting") : t("login.enter")}
              </Text>
            </Pressable>

            <View className="mt-3 items-center">
              <View className="mb-3 h-px w-2" style={styles.separatorLine} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("login.create_account_accessibility")}
                onPress={() => router.replace("/register")}
                className="active:opacity-[0.85]"
              >
                <Text
                  className="text-center"
                  style={styles.accountPromptText}
                >
                  {t("login.no_account")}{" "}
                  <Text className="underline" style={styles.createAccount}>
                    {t("login.create_account")}
                  </Text>
                </Text>
              </Pressable>
            </View>
          </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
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
    backgroundColor: "transparent",
  },
  page: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  content: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 36,
    paddingBottom: 28,
  },
  logoFrame: {
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.crema,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  brand: {
    ...EstilosTexto.display,
    textTransform: "none",
    color: Colores.marronOscuro,
  },
  subtitle: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
  },
  label: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronTexto,
  },
  input: {
    ...EstilosTexto.cuerpo,
    borderColor: Colores.verdeOscuro,
    backgroundColor: Colores.superficie,
    color: Colores.marronOscuro,
  },
  passwordInput: {
    borderColor: Colores.verdeOscuro,
    backgroundColor: Colores.superficie,
  },
  passwordTextInput: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
  },
  rememberCheckbox: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 2,
    backgroundColor: Colores.superficie,
  },
  rememberCheckboxActive: {
    backgroundColor: Colores.verdeOscuro,
  },
  rememberLabel: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
  },
  loginButton: {
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.verdeOscuro,
  },
  loginButtonLabel: {
    ...EstilosTexto.boton,
    color: Colores.superficie,
  },
  separatorLine: {
    backgroundColor: Colores.navInactivo,
  },
  accountPromptText: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
  },
  createAccount: {
    color: Colores.marronOscuro,
  },
});
