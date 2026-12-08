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

import StatusBarBackground from "../../components/StatusBarBackground";
import Ojo from "../../assets/iconos-svg/formularios/ojo.svg";
import CheckBlanco from "../../assets/iconos-svg/formularios/check-blanco.svg";
import DestelloInventario from "../../assets/iconos-svg/inventario-y-jardin/destello-inventario-1.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import { Colores, EstilosTexto } from "../../constants/tema";
import { logoutMockUser, setAuthenticatedUser } from "../../data/mockData";
import {
  clearAuthSession,
  getAuthSession,
  saveAuthSession,
} from "../../data/sessionStorage";
import { loginWithApi } from "../../services/authApi";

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
          setAuthenticatedUser(session.user);
          router.replace("/(tabs)");
        }
      } catch (error) {
        if (activa) {
          Alert.alert(
            "No se pudo restaurar la sesión",
            error instanceof Error
              ? error.message
              : "Intenta iniciar sesión nuevamente.",
          );
          try {
            await clearAuthSession();
          } catch (clearError) {
            Alert.alert(
              "No se pudo borrar la sesión guardada",
              clearError instanceof Error
                ? clearError.message
                : "Borra los datos guardados e inténtalo nuevamente.",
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
  }, [router]);

  const iniciarSesion = async () => {
    setIniciandoSesion(true);

    try {
      const session = await loginWithApi(nombreUsuario, contrasena);
      setAuthenticatedUser(session.user);

      try {
        if (recordarDispositivo) {
          await saveAuthSession(session);
        } else {
          await clearAuthSession();
        }
      } catch (error) {
        logoutMockUser();
        Alert.alert(
          "No se pudo guardar la sesión",
          error instanceof Error
            ? error.message
            : "Intenta iniciar sesión nuevamente.",
        );
        return;
      }

      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "No se pudo iniciar sesión",
        error instanceof Error
          ? error.message
          : "Revisa tus datos e inténtalo nuevamente.",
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
              {destellosLogin.map((position, index) => (
                <DestelloInventario
                  key={`login-sparkle-${index}`}
                  width={10}
                  height={10}
                  style={{ ...position, position: "absolute" }}
                />
              ))}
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
              accessibilityLabel="Logo de FlowersApp"
              resizeMode="contain"
              style={styles.logo}
            />
          </View>
          <Text className="mt-2" style={styles.brand}>
            FlowersApp
          </Text>
          <Text
            className="mt-1.5 text-center"
            style={styles.subtitle}
          >
            Inicia sesión para volver a tu jardín.
          </Text>
          <DivisorDecorativo width={170} height={10} />

          <View className="mt-6 w-full max-w-xs">
            <Text className="mb-1" style={styles.label}>
              USUARIO O CORREO
            </Text>
            <TextInput
              accessibilityLabel="Nombre de usuario o correo"
              autoCapitalize="none"
              autoComplete="username"
              placeholder="Tu usuario o correo"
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
              CONTRASEÑA
            </Text>
            <View
              className="h-11 flex-row items-center rounded-sm border"
              style={styles.passwordInput}
            >
              <TextInput
                accessibilityLabel="Contraseña"
                autoComplete="current-password"
                placeholder="Tu contraseña"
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
                  mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                accessibilityRole="button"
                accessibilityState={{ selected: mostrarContrasena }}
                hitSlop={8}
                onPress={() => setMostrarContrasena((visible) => !visible)}
                className="h-full w-10 items-center justify-center active:opacity-[0.85]"
              >
                <Ojo width={18} height={18} />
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
                RECORDARME EN ESTE DISPOSITIVO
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
                {iniciandoSesion ? "CONECTANDO..." : "ENTRAR"}
              </Text>
            </Pressable>

            <View className="mt-3 items-center">
              <View className="mb-3 h-px w-2" style={styles.separatorLine} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Crear cuenta"
                onPress={() => router.replace("/register")}
                className="active:opacity-[0.85]"
              >
                <Text
                  className="text-center"
                  style={styles.accountPromptText}
                >
                  ¿AÚN NO TIENES CUENTA?{" "}
                  <Text className="underline" style={styles.createAccount}>
                    CREAR CUENTA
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
  demo: {
    ...EstilosTexto.meta,
    textTransform: "none",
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
