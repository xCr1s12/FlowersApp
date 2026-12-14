import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Linking
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import StatusBarBackground from "../../components/StatusBarBackground";
import Check from "../../assets/iconos-svg/formularios/check.svg";
import CheckBlanco from "../../assets/iconos-svg/formularios/check-blanco.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import NoDisponible from "../../assets/iconos-svg/formularios/no-disponible.svg";
import Ojo from "../../assets/iconos-svg/formularios/ojo.svg";
import OjoCerrado from "../../assets/iconos-svg/formularios/ojo-cerrado.svg";
import Button from "../../components/Button";
import PasswordStrength from "../../components/PasswordStrength";
import { isPasswordValid } from "../../utils/passwordValidation";
import BackButton from "../../components/navigation/BackButton";
import DestellosAnimados from "../../components/DestellosAnimados";
import { Colores, EstilosTexto } from "../../constants/tema";
import {
  saveAuthSession,
  setTransientAuthSession,
} from "../../data/sessionStorage";
import { useAuthSession } from "../../context/AuthSessionContext";
import useAuthApi from "../../hooks/useAuthApi";

const destellosGrandes = [
  { top: "29%", left: "70%" },
  { top: "60%", left: "90%" },
  { top: "44%", left: "4%" },
  { top: "1%", left: "9%" },
  { top: "12%", left: "61%" },
  { top: "11%", left: "93%" },
  { top: "20%", left: "27%" },
  { top: "19%", left: "78%" },
  { top: "24%", left: "3%" },
  { top: "33.5%", left: "34%" },
  { top: "37%", left: "69%" },
  { top: "51%", left: "17%" },
  { top: "54%", left: "55%" },
  { top: "60%", left: "70%" },
  { top: "66%", left: "8%" },
  { top: "71%", left: "37%" },
  { top: "76.5%", left: "73%" },
  { top: "84%", left: "22%" },
  { top: "91%", left: "58%" },
  { top: "95%", left: "89%" },
];

function crearSugerenciasUsuario(nombre) {
  const nombreLimpio = nombre
    .replace(/[^a-zA-Z0-9._-]/g, "")
    .toLowerCase();
  const base = (nombreLimpio.length >= 2 ? nombreLimpio : "usuario").slice(0, 14);
  const sufijos = ["2", "26", ...Array.from({ length: 98 }, (_, i) => `${i + 3}`)];

  return sufijos
    .map((sufijo) => `${base.slice(0, 16 - sufijo.length)}${sufijo}`)
    .filter((sugerencia) => sugerencia !== nombreLimpio)
    .slice(0, 2);
}

export default function RegisterScreen() {
  const router = useRouter();
  const { t } = useTranslation("sesion");
  const { register } = useAuthApi();
  const { setSession } = useAuthSession();
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mostrarConfirmarContrasena, setMostrarConfirmarContrasena] =
    useState(false);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [creandoCuenta, setCreandoCuenta] = useState(false);
  const [nombreUsuarioOcupado, setNombreUsuarioOcupado] = useState(false);

  const formatoUsuarioValido = /^[a-zA-Z0-9._-]{3,16}$/.test(nombreUsuario);
  const mostrarEstadoUsuario = nombreUsuario.length > 0;
  const sugerenciasUsuario =
    mostrarEstadoUsuario && (!formatoUsuarioValido || nombreUsuarioOcupado)
      ? crearSugerenciasUsuario(nombreUsuario)
      : [];
  const correoNormalizado = correo.trim().toLowerCase();
  const formatoCorreoValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(
    correoNormalizado,
  );
  const mostrarEstadoCorreo = correo.length > 0;
  const mostrarEstadoConfirmacion = confirmarContrasena.length > 0;
  const contrasenasCoinciden =
    mostrarEstadoConfirmacion && confirmarContrasena === contrasena;
  const contrasenaValida = isPasswordValid(contrasena);
  const puedeCrearCuenta =
    formatoUsuarioValido &&
    formatoCorreoValido &&
    contrasenaValida &&
    contrasenasCoinciden &&
    aceptaTerminos;
  const crearCuenta = async () => {
    setCreandoCuenta(true);
    setNombreUsuarioOcupado(false);

    try {
      const session = await register({
        username: nombreUsuario,
        email: correoNormalizado,
        password: contrasena,
      });

      try {
        await saveAuthSession(session);
      } catch (error) {
        setTransientAuthSession(session);
        Alert.alert(
          t("register.account_created_title"),
          t("register.account_created_session_error", {
            error: error instanceof Error ? error.message : "",
          }),
        );
      }

      setSession(session);
      router.replace("/(tabs)");
    } catch (error) {
      if (
        error instanceof Error &&
        /nombre de usuario.*(existe|registrado|ocupado)/i.test(error.message)
      ) {
        setNombreUsuarioOcupado(true);
      }
      Alert.alert(
        t("register.create_account_error_title"),
        error instanceof Error
          ? error.message
          : t("register.create_account_error_fallback"),
      );
    } finally {
      setCreandoCuenta(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView className="flex-1" style={styles.safeArea} edges={["top"]}>
        <View style={styles.page}>
          <KeyboardAvoidingView
            className="flex-1"
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <DestellosAnimados positions={destellosGrandes} />
            </View>
            <ScrollView
              className="flex-1 w-full"
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
            >
          <BackButton
            accessibilityLabel={t("register.accessibility_back")}
            label={t("register.back")}
            onPress={() => router.back()}
          />
          <View className="w-full h-auto items-center pt-2">
            <Text className="mb-2" style={styles.title}>
              {t("register.title")}
            </Text>
            <DivisorDecorativo  width={170} height={10} />
          </View>

          <View style={styles.form}>
            <View style={styles.campo}>
              <Text style={styles.etiqueta}>{t("register.username")}</Text>
              <View
                style={[
                  styles.recuadro,
                  formatoUsuarioValido && styles.recuadroValido,
                  mostrarEstadoUsuario &&
                    !formatoUsuarioValido &&
                    styles.recuadroError,
                ]}
              >
                <TextInput
                  accessibilityLabel={t("register.username_accessibility")}
                  style={styles.input}
                  value={nombreUsuario}
                  onChangeText={(value) => {
                    setNombreUsuario(value);
                    setNombreUsuarioOcupado(false);
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  maxLength={16}
                  placeholder={t("register.username_placeholder")}
                  placeholderTextColor={Colores.placeholder}
                  returnKeyType="next"
                />
                {formatoUsuarioValido ? <Check width={14} height={10} /> : null}
                {mostrarEstadoUsuario && !formatoUsuarioValido ? (
                  <NoDisponible width={14} height={10} />
                ) : null}
              </View>
              {mostrarEstadoUsuario ? (
                <View style={styles.estadoUsuario}>
                  {formatoUsuarioValido ? (
                    <Check width={14} height={10} />
                  ) : (
                    <NoDisponible width={14} height={10} />
                  )}
                  <Text
                    style={[
                      styles.textoEstadoUsuario,
                      formatoUsuarioValido && styles.textoDisponible,
                    ]}
                  >
                    {formatoUsuarioValido
                      ? t("register.valid_format")
                      : t("register.username_validation")}
                  </Text>
                </View>
              ) : null}
              {sugerenciasUsuario.length > 0 ? (
                <View
                  accessibilityLabel={t(
                    "register.username_suggestions_accessibility",
                  )}
                  style={styles.sugerenciasUsuario}
                >
                  <Text style={styles.etiquetaSugerencias}>
                    {t("register.try_with")}
                  </Text>
                  {sugerenciasUsuario.map((sugerencia) => (
                    <Pressable
                      key={sugerencia}
                      accessibilityRole="button"
                      accessibilityLabel={t(
                        "register.use_suggested_username",
                        { name: sugerencia },
                      )}
                      onPress={() => {
                        setNombreUsuario(sugerencia);
                        setNombreUsuarioOcupado(false);
                      }}
                      className="active:opacity-[0.85]"
                      style={styles.sugerenciaUsuario}
                    >
                      <Text style={styles.textoSugerencia}>{sugerencia}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>

            <View style={styles.campo}>
              <Text style={styles.etiqueta}>{t("register.email")}</Text>
              <View
                style={[
                  styles.recuadro,
                  formatoCorreoValido && styles.recuadroValido,
                  mostrarEstadoCorreo &&
                    !formatoCorreoValido &&
                    styles.recuadroError,
                ]}
              >
                <TextInput
                  accessibilityLabel={t("register.email_accessibility")}
                  style={styles.input}
                  value={correo}
                  onChangeText={setCorreo}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  keyboardType="email-address"
                  placeholder={t("register.email_placeholder")}
                  placeholderTextColor={Colores.placeholder}
                  returnKeyType="next"
                />
                {formatoCorreoValido ? <Check width={14} height={10} /> : null}
                {mostrarEstadoCorreo && !formatoCorreoValido ? (
                  <NoDisponible width={14} height={10} />
                ) : null}
              </View>
              {mostrarEstadoCorreo ? (
                <View style={styles.estadoUsuario}>
                  {formatoCorreoValido ? (
                    <Check width={14} height={10} />
                  ) : (
                    <NoDisponible width={14} height={10} />
                  )}
                  <Text
                    style={[
                      styles.textoEstadoUsuario,
                      formatoCorreoValido && styles.textoDisponible,
                    ]}
                  >
                    {!formatoCorreoValido
                      ? t("register.invalid_email_format")
                      : t("register.valid_format")}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.campo}>
              <Text style={styles.etiqueta}>{t("register.password")}</Text>
              <View style={[styles.recuadro, styles.recuadroContrasena]}>
                <TextInput
                  accessibilityLabel={t("register.password_accessibility")}
                  style={styles.input}
                  value={contrasena}
                  onChangeText={setContrasena}
                  maxLength={72}
                  secureTextEntry={!mostrarContrasena}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  returnKeyType="done"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    mostrarContrasena
                      ? t("register.hide_password")
                      : t("register.show_password")
                  }
                  accessibilityState={{ selected: mostrarContrasena }}
                  onPress={() => setMostrarContrasena((visible) => !visible)}
                  hitSlop={10}
                  className="active:opacity-[0.85]"
                  style={styles.botonOjo}
                >
                  {mostrarContrasena ? (
                    <Ojo width={24} height={24} />
                  ) : (
                    <OjoCerrado width={24} height={24} />
                  )}
                </Pressable>
              </View>
              <PasswordStrength password={contrasena} />
            </View>
            <View style={styles.campo}>
              <Text style={styles.etiqueta}>
                {t("register.repeat_password")}
              </Text>
              <View
                style={[
                  styles.recuadro,
                  styles.recuadroContrasena,
                  contrasenasCoinciden && styles.recuadroValido,
                  mostrarEstadoConfirmacion &&
                    !contrasenasCoinciden &&
                    styles.recuadroError,
                ]}
              >
                <TextInput
                  accessibilityLabel={t(
                    "register.repeat_password_accessibility",
                  )}
                  style={styles.input}
                  value={confirmarContrasena}
                  onChangeText={setConfirmarContrasena}
                  secureTextEntry={!mostrarConfirmarContrasena}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  returnKeyType="done"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    mostrarConfirmarContrasena
                      ? t("register.hide_repeated_password")
                      : t("register.show_repeated_password")
                  }
                  accessibilityState={{
                    selected: mostrarConfirmarContrasena,
                  }}
                  onPress={() =>
                    setMostrarConfirmarContrasena((visible) => !visible)
                  }
                  hitSlop={10}
                  className="active:opacity-[0.85]"
                  style={styles.botonOjo}
                >
                  {mostrarConfirmarContrasena ? (
                    <Ojo width={24} height={24} />
                  ) : (
                    <OjoCerrado width={24} height={24} />
                  )}
                </Pressable>
              </View>
              {mostrarEstadoConfirmacion ? (
                <View style={styles.estadoUsuario}>
                  {contrasenasCoinciden ? (
                    <Check width={14} height={10} />
                  ) : (
                    <NoDisponible width={14} height={10} />
                  )}
                  <Text
                    style={[
                      styles.textoEstadoUsuario,
                      contrasenasCoinciden && styles.textoDisponible,
                    ]}
                  >
                    {contrasenasCoinciden
                      ? t("register.passwords_match")
                      : t("register.passwords_mismatch")}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <View style={styles.pieFormulario}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel={t("register.accept_terms_accessibility")}
              accessibilityState={{ checked: aceptaTerminos }}
              onPress={() => setAceptaTerminos((acepta) => !acepta)}
              className="active:opacity-[0.85]"
              style={styles.aceptarTerminos}
            >
              <View
                style={[
                  styles.casillaTerminos,
                  aceptaTerminos && styles.casillaTerminosActiva,
                ]}
              >
                {aceptaTerminos ? <CheckBlanco width={11} height={8} /> : null}
              </View>
              <Text style={styles.textoTerminos}>
                {t("register.accept_terms")}{" "}
                <Text
                  className="underline text-black active:opacity-[0.85]"
                  onPress={() =>
                    Linking.openURL("https://flowersapp-terminos.vercel.app/")
                  }
                >
                  {t("register.terms_and_privacy")}
                </Text>
              </Text>
            </Pressable>

            <Button
              label={
                creandoCuenta
                  ? t("register.creating_account")
                  : t("register.create_account")
              }
              disabled={!puedeCrearCuenta || creandoCuenta}
              backgroundColor={Colores.verde}
              disabledBackgroundColor={Colores.verdeDeshabilitado}
              disabledOpacity={1}
              onPress={crearCuenta}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("register.enter_accessibility")}
              onPress={() => router.replace("/login")}
              className="active:opacity-[0.85]"
              style={styles.iniciarSesion}
            >
              <Text style={styles.textoIniciarSesion}>
                {t("register.has_account")}{" "}
              </Text>
              <Text style={[styles.textoIniciarSesion, styles.enlaceTerminos]}>
                {t("register.enter")}
              </Text>
            </Pressable>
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
  container: {
  },
  text: EstilosTexto.meta,
  content: {
    flexGrow: 1,
    paddingHorizontal: 32,
    paddingTop: 22,
    paddingBottom: 32,
  },
  title: {
    ...EstilosTexto.tituloPantalla,
    textTransform: "none",
    color: Colores.marronOscuro,
    lineHeight: 36,
  },
  form: {
    width: "100%",
    maxWidth: 380,
    alignSelf: "center",
    marginTop: 24,
  },
  pieFormulario: {
    width: "100%",
    maxWidth: 380,
    alignSelf: "center",
    gap: 16,
    marginTop: 2,
  },
  aceptarTerminos: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 2,
  },
  casillaTerminos: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 2,
    backgroundColor: Colores.superficie,
  },
  casillaTerminosActiva: {
    backgroundColor: Colores.verdeOscuro,
  },
  textoTerminos: {
    ...EstilosTexto.cuerpo,
    flex: 1,
    color: Colores.marronOscuro,
    lineHeight: 17,
  },
  enlaceTerminos: {
    textDecorationLine: "underline",
  },
  iniciarSesion: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: 1,
  },
  textoIniciarSesion: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
  },
  campo: {
    width: "100%",
    marginBottom: 18,
  },
  etiqueta: {
    ...EstilosTexto.cardTitulo,
    marginBottom: 8,
    color: Colores.marronTexto,
    lineHeight: 13,
  },
  recuadro: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colores.marronTexto,
    borderRadius: 4,
    backgroundColor: Colores.superficie,
    paddingHorizontal: 12,
  },
  recuadroValido: {
    borderColor: Colores.verdeOscuro,
  },
  recuadroError: {
    borderColor: Colores.aviso,
  },
  recuadroContrasena: {
    borderColor: Colores.marronOscuro,
  },
  input: {
    ...EstilosTexto.cuerpo,
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    color: Colores.marronOscuro,
  },
  estadoUsuario: {
    minHeight: 25,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 1,
    paddingTop: 6,
  },
  textoEstadoUsuario: {
    ...EstilosTexto.meta,
    color: Colores.aviso,
    lineHeight: 13,
  },
  textoDisponible: {
    color: Colores.verdeOscuro,
  },
  sugerenciasUsuario: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 7,
  },
  etiquetaSugerencias: {
    ...EstilosTexto.boton,
    color: Colores.marronTexto,
    textTransform: "none",
    lineHeight: 13,
  },
  sugerenciaUsuario: {
    minHeight: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronTexto,
    borderRadius: 5,
    backgroundColor: Colores.superficie,
    paddingHorizontal: 10,
  },
  textoSugerencia: {
    ...EstilosTexto.meta,
    color: Colores.marronOscuro,
  },
  botonOjo: {
    width: 30,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginRight: -6,
  },
});
