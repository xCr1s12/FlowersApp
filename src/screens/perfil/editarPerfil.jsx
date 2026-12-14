import React, { useState } from "react";
import {
  Alert,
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

import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar4 from "../../assets/iconos-svg/sprites/avatar-4.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import Avatar6 from "../../assets/iconos-svg/sprites/avatar-6.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import BackButton from "../../components/navigation/BackButton";
import Button from "../../components/Button";
import FondoDestellos from "../../components/FondoDestellos";
import StatusBarBackground from "../../components/StatusBarBackground";
import { Colores, EstilosTexto } from "../../constants/tema";
import useAuthApi from "../../hooks/useAuthApi";
import useSessionUser from "../../hooks/useSessionUser";
import { useTranslation } from "react-i18next";

const avatars = [
  { id: 1, Component: Avatar1 },
  { id: 2, Component: Avatar2 },
  { id: 3, Component: Avatar3 },
  { id: 4, Component: Avatar4 },
  { id: 5, Component: Avatar5 },
  { id: 6, Component: Avatar6 },
];
const MAX_NAME_LENGTH = 16;
const MAX_DESCRIPTION_LENGTH = 160;

export default function EditarPerfilScreen() {
  const { t } = useTranslation("perfil");
  const { user, loading, error } = useSessionUser();

  if (loading) {
    return (
      <View style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <Text style={styles.heading}>{t("editarPerfil.loading")}</Text>
        </SafeAreaView>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <Text accessibilityLiveRegion="polite" style={styles.heading}>
            {error ?? t("editarPerfil.profile_not_found")}
          </Text>
        </SafeAreaView>
      </View>
    );
  }

  return <EditarPerfilForm user={user} />;
}

function EditarPerfilForm({ user }) {
  const { t } = useTranslation("perfil");
  const router = useRouter();
  const { updateProfile } = useAuthApi();
  const [name, setName] = useState(user.username ?? "");
  const [description, setDescription] = useState(
    user.profileDescription ?? "",
  );
  const [avatarId, setAvatarId] = useState(user.avatarId ?? 1);
  const [saving, setSaving] = useState(false);
  const normalizedName = name.trim();
  const validName = /^[a-zA-Z0-9._-]{3,16}$/.test(normalizedName);
  const canSave =
    validName && description.trim().length > 0 && !saving;

  const saveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({
        username: normalizedName,
        profileDescription: description.trim(),
        avatarId,
      });
      router.back();
    } catch (error) {
      Alert.alert(
        t("editarPerfil.save_error_title"),
        error instanceof Error ? error.message : t("editarPerfil.default_retry_error"),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <FondoDestellos />
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <BackButton
            accessibilityLabel={t("editarPerfil.back_accessibility")}
            label={t("editarPerfil.back")}
            onPress={() => router.back()}
          />

          <Text style={styles.heading}>{t("editarPerfil.title")}</Text>
          <DivisorDecorativo width={238} height={14} />

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t("editarPerfil.choose_avatar")}</Text>
            <View style={styles.avatarGrid}>
              {avatars.map(({ id, Component }) => {
                const selected = avatarId === id;
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="radio"
                    accessibilityLabel={t("editarPerfil.avatar_accessibility", { id })}
                    accessibilityState={{ selected }}
                    onPress={() => setAvatarId(id)}
                    className="active:opacity-[0.85]"
                    style={[
                      styles.avatarOption,
                      selected && styles.selectedAvatarOption,
                    ]}
                  >
                    <Component width={48} height={48} />
                    {selected ? (
                      <View style={styles.selectedMark}>
                        <Text style={styles.selectedMarkText}>✓</Text>
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t("editarPerfil.name")}</Text>
            <View style={styles.inputFrame}>
              <TextInput
                accessibilityLabel={t("editarPerfil.name_accessibility")}
                autoCapitalize="none"
                maxLength={MAX_NAME_LENGTH}
                onChangeText={setName}
                placeholder={t("editarPerfil.name_placeholder")}
                placeholderTextColor={Colores.placeholder}
                returnKeyType="done"
                style={styles.nameInput}
                value={name}
              />
              <Text style={styles.counter}>
                {name.length}/{MAX_NAME_LENGTH}
              </Text>
            </View>
            {!validName && name.length > 0 ? (
              <Text style={styles.validationMessage}>
                {t("editarPerfil.name_validation")}
              </Text>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t("editarPerfil.profile_phrase")}</Text>
            <View style={[styles.inputFrame, styles.descriptionFrame]}>
              <TextInput
                accessibilityLabel={t("editarPerfil.profile_phrase_accessibility")}
                maxLength={MAX_DESCRIPTION_LENGTH}
                multiline
                onChangeText={setDescription}
                placeholder={t("editarPerfil.profile_phrase_placeholder")}
                placeholderTextColor={Colores.placeholder}
                style={styles.descriptionInput}
                textAlignVertical="top"
                value={description}
              />
              <Text style={styles.counter}>
                {description.length}/{MAX_DESCRIPTION_LENGTH}
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            <Button
              label={saving ? t("editarPerfil.saving") : t("editarPerfil.save_changes")}
              onPress={saveProfile}
              disabled={!canSave}
            />
            <Button
              label={t("editarPerfil.cancel")}
              onPress={() => router.back()}
              variant="neutral"
            />
          </View>
        </ScrollView>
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
  },
  content: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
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
    marginTop: 12,
  },
  sectionLabel: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronTexto,
    marginBottom: 5,
  },
  avatarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  avatarOption: {
    alignItems: "center",
    backgroundColor: Colores.crema,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    flexBasis: "31.5%",
    flexGrow: 1,
    height: 58,
    justifyContent: "center",
    position: "relative",
  },
  selectedAvatarOption: {
    borderColor: Colores.verdeOscuro,
  },
  selectedMark: {
    alignItems: "center",
    backgroundColor: Colores.verdeOscuro,
    borderColor: Colores.marronOscuro,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    height: 15,
    justifyContent: "center",
    position: "absolute",
    right: 0,
    top: 0,
    width: 15,
  },
  selectedMarkText: {
    color: Colores.superficie,
    fontSize: 10,
    lineHeight: 12,
  },
  inputFrame: {
    alignItems: "center",
    backgroundColor: Colores.superficie,
    borderColor: Colores.verdeOscuro,
    borderRadius: 3,
    borderWidth: 2,
    flexDirection: "row",
    minHeight: 34,
    paddingHorizontal: 8,
  },
  nameInput: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    flex: 1,
    minHeight: 30,
    paddingVertical: 3,
  },
  counter: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginLeft: 6,
  },
  validationMessage: {
    ...EstilosTexto.meta,
    color: Colores.aviso,
    marginTop: 4,
  },
  descriptionFrame: {
    alignItems: "flex-end",
    minHeight: 66,
    paddingVertical: 5,
  },
  descriptionInput: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    flex: 1,
    minHeight: 50,
    paddingVertical: 2,
  },
  actions: {
    alignSelf: "stretch",
    gap: 6,
    marginTop: 10,
  },
});
