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
import LogoDialogo from "../../components/LogoDialogo";
import StatusBarBackground from "../../components/StatusBarBackground";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import FondoDestellos from "../../components/FondoDestellos";
import Ojo from "../../assets/iconos-svg/formularios/ojo.svg";
import OjoCerrado from "../../assets/iconos-svg/formularios/ojo-cerrado.svg";
import { Colores, EstilosTexto } from "../../constants/tema";
import useAuthApi from "../../hooks/useAuthApi";
import { getPasswordRequirements } from "../../utils/passwordValidation";
import { useTranslation } from "react-i18next";

function PasswordField({ label, value, onChangeText, visible, onToggleVisible, autoComplete, t }) {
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
          accessibilityLabel={visible ? t("cambiarContrasena.hide_password") : t("cambiarContrasena.show_password")}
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

function PasswordStrengthTranslated({ password, t }) {
  if (!password) return null;

  const checks = getPasswordRequirements(password);
  const passedRequirements = checks.filter((requirement) => requirement.valid).length;
  const strength = passedRequirements === checks.length
    ? { key: "strong", bars: 4, color: Colores.verde }
    : checks[0].valid && passedRequirements >= 3
      ? { key: "medium", bars: 2, color: Colores.dorado }
      : { key: "weak", bars: 1, color: Colores.aviso };

  return (
    <View
      accessibilityLabel={t("cambiarContrasena.strength_accessibility", {
        strength: t(`cambiarContrasena.strength_levels.${strength.key}`).toLowerCase(),
      })}
      style={styles.strengthContainer}
    >
      <View style={styles.strengthLabels}>
        <Text style={styles.strengthLabel}>{t("cambiarContrasena.strength")}</Text>
        <Text style={styles.strengthLabel}>
          {t(`cambiarContrasena.strength_levels.${strength.key}`)}
        </Text>
      </View>
      <View style={styles.strengthBars}>
        {Array.from({ length: 4 }, (_, index) => (
          <View
            key={index}
            style={[
              styles.strengthBar,
              {
                backgroundColor:
                  index < strength.bars ? strength.color : Colores.crema,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.passwordRequirements}>
        {checks.map(({ valid }, index) => (
          <View
            key={index}
            accessibilityRole="checkbox"
            accessibilityLabel={t(`cambiarContrasena.requirements.${index}`)}
            accessibilityState={{ checked: valid }}
            style={styles.passwordRequirement}
          >
            <View
              style={[
                styles.passwordCheckbox,
                valid && styles.passwordCheckboxValid,
              ]}
            >
              {valid ? <Text style={styles.passwordCheck}>✓</Text> : null}
            </View>
            <Text style={styles.strengthLabel}>
              {t(`cambiarContrasena.requirements.${index}`)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function CambiarContrasenaScreen() {
  const { t } = useTranslation("perfil");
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
          : t("cambiarContrasena.default_error"),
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
              accessibilityLabel={t("cambiarContrasena.back_accessibility")}
              label={t("cambiarContrasena.back")}
              onPress={() => router.back()}
            />
            <Text style={styles.heading}>{t("cambiarContrasena.title")}</Text>
            <DivisorDecorativo width={238} height={14} />
            <Text style={styles.description}>
              {t("cambiarContrasena.description")}
            </Text>

            <View style={styles.form}>
              <PasswordField
                label={t("cambiarContrasena.current_password")}
                value={contrasenaActual}
                onChangeText={setContrasenaActual}
                visible={visibilidad[0]}
                onToggleVisible={() => toggleVisibility(0)}
                autoComplete="current-password"
                t={t}
              />
              <PasswordField
                label={t("cambiarContrasena.new_password")}
                value={contrasenaNueva}
                onChangeText={setContrasenaNueva}
                visible={visibilidad[1]}
                onToggleVisible={() => toggleVisibility(1)}
                autoComplete="new-password"
                t={t}
              />
              <PasswordStrengthTranslated password={contrasenaNueva} t={t} />
              <PasswordField
                label={t("cambiarContrasena.repeat_new_password")}
                value={confirmacion}
                onChangeText={setConfirmacion}
                visible={visibilidad[2]}
                onToggleVisible={() => toggleVisibility(2)}
                autoComplete="new-password"
                t={t}
              />
              {confirmacion.length > 0 && confirmacion !== contrasenaNueva ? (
                <Text accessibilityLiveRegion="polite" style={styles.validationError}>
                  {t("cambiarContrasena.password_mismatch")}
                </Text>
              ) : null}
            </View>

            <View style={styles.actions}>
              <Button
                label={t("cambiarContrasena.change_password")}
                disabled={!formularioValido || guardando}
                onPress={() => setAviso("confirm")}
              />
              <Button
                label={t("cambiarContrasena.cancel")}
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
              <LogoDialogo />
              <Text style={styles.dialogTitle}>
                {aviso === "confirm"
                  ? t("cambiarContrasena.confirm_title")
                  : aviso === "success"
                    ? t("cambiarContrasena.success_title")
                    : t("cambiarContrasena.error_title")}
              </Text>
              <Text style={styles.dialogBody}>
                {aviso === "confirm"
                  ? t("cambiarContrasena.confirm_body")
                  : aviso === "success"
                    ? t("cambiarContrasena.success_body")
                    : avisoMensaje}
              </Text>
              <View style={styles.dialogButtons}>
                {aviso === "confirm" ? (
                  <>
                    <Button
                      label={t("cambiarContrasena.confirm")}
                      onPress={() => void guardarContrasena()}
                      size="compact"
                      disabled={guardando}
                    />
                    <Button
                      label={t("cambiarContrasena.cancel")}
                      onPress={() => setAviso(null)}
                      size="compact"
                      variant="neutral"
                    />
                  </>
                ) : (
                  <Button
                    label={t("cambiarContrasena.understood")}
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
  strengthContainer: {
    width: "100%",
    marginTop: 8,
  },
  strengthLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  strengthLabel: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronTexto,
    lineHeight: 17,
  },
  strengthBars: {
    width: "100%",
    flexDirection: "row",
    gap: 5,
  },
  strengthBar: {
    flex: 1,
    height: 12,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
  },
  passwordRequirements: {
    gap: 5,
    marginTop: 10,
  },
  passwordRequirement: {
    minHeight: 25,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  passwordCheckbox: {
    width: 25,
    height: 25,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronTexto,
    borderRadius: 2,
  },
  passwordCheckboxValid: {
    borderColor: Colores.verdeOscuro,
    backgroundColor: Colores.verdeOscuro,
  },
  passwordCheck: {
    color: Colores.superficie,
    fontSize: 16,
    lineHeight: 18,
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
