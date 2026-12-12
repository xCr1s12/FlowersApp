import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";

import BackButton from "../../components/navigation/BackButton";
import Button from "../../components/Button";
import PasswordStrength from "../../components/PasswordStrength";
import StatusBarBackground from "../../components/StatusBarBackground";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import FondoDestellos from "../../components/FondoDestellos";
import Ojo from "../../assets/iconos-svg/formularios/ojo.svg";
import OjoCerrado from "../../assets/iconos-svg/formularios/ojo-cerrado.svg";
import { Colores, EstilosTexto } from "../../constants/tema";
import useAuthApi from "../../hooks/useAuthApi";

function PasswordField({
  label,
  value,
  onChangeText,
  visible,
  onToggleVisible,
  autoComplete,
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputFrame}>
        <TextInput
          accessibilityLabel={label}
          autoCapitalize="none"
          autoComplete={autoComplete}
          autoCorrect={false}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          style={styles.input}
          value={value}
          maxLength={72}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          accessibilityState={{ selected: visible }}
          hitSlop={10}
          onPress={onToggleVisible}
          className="active:opacity-[0.85]"
          style={styles.eyeButton}
        >
          {visible ? <Ojo width={24} height={24} /> : <OjoCerrado width={24} height={24} />}
        </Pressable>
      </View>
    </View>
  );
}

export default function CambiarContrasenaScreen() {
  const router = useRouter();
  const { changePassword } = useAuthApi();
  const [contrasenaActual, setContrasenaActual] = useState("");
  const [contrasenaNueva, setContrasenaNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [visibilidad, setVisibilidad] = useState([false, false, false]);
  const [aviso, setAviso] = useState(null);
  const [avisoMensaje, setAvisoMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const contrasenaValida =
    contrasenaNueva.length >= 8 &&
    /[A-Z]/.test(contrasenaNueva) &&
    /\d/.test(contrasenaNueva) &&
    /[@$%&!?^~]/.test(contrasenaNueva);
  const formularioValido =
    contrasenaActual.length > 0 &&
    contrasenaValida &&
    confirmacion === contrasenaNueva;

  const toggleVisibility = (index) => {
    setVisibilidad((current) =>
      current.map((visible, currentIndex) =>
        currentIndex === index ? !visible : visible,
      ),
    );
  };

  const guardarContrasena = async () => {
    setGuardando(true);
    setAvisoMensaje("");
    try {
      await changePassword({
        currentPassword: contrasenaActual,
        newPassword: contrasenaNueva,
      });
      setContrasenaActual("");
      setContrasenaNueva("");
      setConfirmacion("");
      setAviso("success");
    } catch (error) {
      setAvisoMensaje(
        error instanceof Error
          ? error.message
          : "No se pudo cambiar la contraseña.",
      );
      setAviso("error");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <FondoDestellos />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardAvoiding}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <BackButton
              accessibilityLabel="Volver a ajustes"
              label="VOLVER A AJUSTES"
              onPress={() => router.back()}
            />
            <Text style={styles.heading}>CAMBIAR CONTRASEÑA</Text>
            <DivisorDecorativo width={238} height={14} />
            <Text style={styles.description}>
              Ingresa tu contraseña actual y elige una nueva para tu cuenta.
            </Text>

            <View style={styles.form}>
              <PasswordField
                label="CONTRASEÑA ACTUAL"
                value={contrasenaActual}
                onChangeText={setContrasenaActual}
                visible={visibilidad[0]}
                onToggleVisible={() => toggleVisibility(0)}
                autoComplete="current-password"
              />
              <PasswordField
                label="NUEVA CONTRASEÑA"
                value={contrasenaNueva}
                onChangeText={setContrasenaNueva}
                visible={visibilidad[1]}
                onToggleVisible={() => toggleVisibility(1)}
                autoComplete="new-password"
              />
              <PasswordStrength password={contrasenaNueva} />
              <PasswordField
                label="REPETIR NUEVA CONTRASEÑA"
                value={confirmacion}
                onChangeText={setConfirmacion}
                visible={visibilidad[2]}
                onToggleVisible={() => toggleVisibility(2)}
                autoComplete="new-password"
              />
              {confirmacion.length > 0 && confirmacion !== contrasenaNueva ? (
                <Text accessibilityLiveRegion="polite" style={styles.validationError}>
                  Las contraseñas no coinciden.
                </Text>
              ) : null}
            </View>

            <View style={styles.actions}>
              <Button
                label="CAMBIAR CONTRASEÑA"
                disabled={!formularioValido || guardando}
                onPress={() => setAviso("confirm")}
              />
              <Button
                label="CANCELAR"
                variant="neutral"
                onPress={() => router.back()}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        <Modal
          animationType="fade"
          navigationBarTranslucent
          onRequestClose={() => setAviso(null)}
          statusBarTranslucent
          transparent
          visible={Boolean(aviso)}
        >
          <View style={styles.dialogBackdrop}>
            <View accessibilityViewIsModal style={styles.dialog}>
              <View style={styles.dialogIcon} />
              <Text style={styles.dialogTitle}>
                {aviso === "confirm"
                  ? "¿CAMBIAR CONTRASEÑA?"
                  : aviso === "success"
                    ? "CONTRASEÑA ACTUALIZADA"
                    : "NO SE PUDO CAMBIAR"}
              </Text>
              <Text style={styles.dialogBody}>
                {aviso === "confirm"
                  ? "Estás a punto de cambiar la contraseña de tu cuenta. ¿Quieres continuar?"
                  : aviso === "success"
                    ? "La contraseña de tu cuenta se actualizó correctamente."
                    : avisoMensaje}
              </Text>
              <View style={styles.dialogButtons}>
                {aviso === "confirm" ? (
                  <>
                    <Button
                      label="CONFIRMAR"
                      onPress={() => void guardarContrasena()}
                      size="compact"
                      disabled={guardando}
                    />
                    <Button
                      label="CANCELAR"
                      onPress={() => setAviso(null)}
                      size="compact"
                      variant="neutral"
                    />
                  </>
                ) : (
                  <Button
                    label="ENTENDIDO"
                    onPress={() => setAviso(null)}
                    size="compact"
                    variant="neutral"
                  />
                )}
              </View>
            </View>
          </View>
        </Modal>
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
  keyboardAvoiding: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 12,
    paddingBottom: 24,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    letterSpacing: 0.6,
    marginTop: 8,
    marginBottom: 8,
    textAlign: "center",
  },
  description: {
    ...EstilosTexto.cuerpo,
    alignSelf: "stretch",
    color: Colores.marronTexto,
    marginTop: 14,
  },
  form: {
    alignSelf: "stretch",
    gap: 12,
    marginBottom: 18,
    marginTop: 16,
  },
  actions: {
    alignSelf: "stretch",
    gap: 10,
  },
  field: {
    alignSelf: "stretch",
    gap: 5,
  },
  fieldLabel: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronTexto,
  },
  inputFrame: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    backgroundColor: Colores.superficie,
    paddingLeft: 12,
    paddingRight: 8,
  },
  input: {
    ...EstilosTexto.cuerpo,
    flex: 1,
    color: Colores.marronOscuro,
    minHeight: 44,
    paddingVertical: 8,
  },
  eyeButton: {
    alignItems: "center",
    justifyContent: "center",
    width: 36,
    height: 40,
  },
  validationError: {
    ...EstilosTexto.meta,
    color: Colores.aviso,
  },
  dialogBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(35, 25, 19, 0.68)",
    paddingHorizontal: 16,
  },
  dialog: {
    width: "80%",
    maxWidth: 340,
    alignItems: "center",
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    backgroundColor: Colores.superficie,
    padding: 14,
  },
  dialogIcon: {
    width: 48,
    height: 48,
    marginBottom: 10,
    borderColor: Colores.marronOscuro,
    borderRadius: 3,
    borderWidth: 2,
    backgroundColor: Colores.crema,
  },
  dialogTitle: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    textAlign: "center",
    marginBottom: 8,
  },
  dialogBody: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    textAlign: "center",
  },
  dialogButtons: {
    width: "100%",
    gap: 8,
    marginTop: 12,
  },
});
