import React, { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar4 from "../../assets/iconos-svg/sprites/avatar-4.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import Avatar6 from "../../assets/iconos-svg/sprites/avatar-6.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import Button from "../../components/Button";
import BackButton from "../../components/navigation/BackButton";
import FondoDestellos from "../../components/FondoDestellos";
import LogoDialogo from "../../components/LogoDialogo";
import { Colores, EstilosTexto } from "../../constants/tema";
import useConversations from "../../hooks/useConversations";
import useSessionUser from "../../hooks/useSessionUser";

const avatars = [Avatar1, Avatar2, Avatar3, Avatar4, Avatar5, Avatar6];

export default function ChatSettingsScreen() {
  const { t, i18n } = useTranslation("comunidad");
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = typeof params.id === "string" ? params.id : "";
  const name = typeof params.name === "string" ? params.name : t("chatSettings.fallbackParticipantName");
  const avatarId = Number(
    typeof params.avatarId === "string" ? params.avatarId : 1,
  );
  const createdAt = typeof params.createdAt === "string" ? params.createdAt : "";
  const ContactAvatar = avatars[avatarId - 1] ?? Avatar1;
  const { user } = useSessionUser();
  const OwnAvatar = avatars[(user?.avatarId ?? 1) - 1] ?? Avatar1;
  const { clearConversation } = useConversations(id);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const confirmarEliminacion = async () => {
    setDeleting(true);
    try {
      await clearConversation();
      router.replace("/comunidad/messages");
    } catch (error) {
      Alert.alert(
        t("chatSettings.deleteErrorTitle"),
        error instanceof Error ? error.message : t("chatSettings.retryMessage"),
      );
    } finally {
      setDeleting(false);
      setDeleteDialogVisible(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <FondoDestellos />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <BackButton
            accessibilityLabel={t("chatSettings.backAccessibility")}
            label={t("chatSettings.backLabel")}
            onPress={() => router.back()}
          />

          <View style={styles.pageHeader}>
            <Text style={styles.heading}>{t("chatSettings.pageTitle")}</Text>
            <DivisorDecorativo width={238} height={14} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t("chatSettings.informationSection")}</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>{t("chatSettings.creationDateLabel")}</Text>
              <Text style={styles.infoDate}>
                {createdAt
                  ? new Date(createdAt).toLocaleDateString(i18n.language === "it" ? "it-IT" : i18n.language === "en" ? "en-US" : "es-CL")
                  : t("chatSettings.dateUnavailable")}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t("chatSettings.participantsSection", { count: 2 })}</Text>
            <View style={styles.participantsCard}>
              <View style={styles.participantRow}>
                <View style={styles.avatarFrame}>
                  <OwnAvatar width={42} height={42} />
                </View>
                <View style={styles.participantInfo}>
                  <Text style={styles.participantName}>
                    {user?.username?.toUpperCase() ?? t("chatSettings.fallbackCurrentUserName")}
                  </Text>
                  <Text style={styles.participantLevel}>{t("chatSettings.currentUserLabel")}</Text>
                </View>
              </View>

              <View style={styles.rowDivider} />

              <View style={styles.participantRow}>
                <View style={styles.avatarFrame}>
                  <ContactAvatar width={42} height={42} />
                </View>
                <View style={styles.participantInfo}>
                  <Text style={styles.participantName}>{name}</Text>
                  <Text style={styles.participantLevel}>{t("chatSettings.fallbackParticipantName")}</Text>
                </View>
              </View>
            </View>
          </View>

          <Pressable
            accessibilityLabel={t("chatSettings.deleteButtonAccessibility")}
            accessibilityRole="button"
            className="active:opacity-[0.8]"
            onPress={() => setDeleteDialogVisible(true)}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteText}>{t("chatSettings.deleteButton")}</Text>
          </Pressable>

          <Text style={styles.warningText}>{t("chatSettings.deleteWarning")}</Text>
        </ScrollView>
      </View>
      <Modal
        animationType="fade"
        onRequestClose={() => setDeleteDialogVisible(false)}
        transparent
        visible={deleteDialogVisible}
      >
        <View style={styles.dialogBackdrop}>
          <View accessibilityViewIsModal style={styles.deleteDialog}>
            <LogoDialogo />
            <Text style={styles.dialogTitle}>{t("chatSettings.deleteDialogTitle")}</Text>
            <Text style={styles.dialogBody}>
              {t("chatSettings.deleteWarning")}
            </Text>
            <View style={styles.dialogButtons}>
              <Button
                label={deleting ? t("chatSettings.deletingLabel") : t("chatSettings.confirmDeleteLabel")}
                onPress={() => void confirmarEliminacion()}
                disabled={deleting}
                size="compact"
                variant="danger"
              />
              <Button
                label={t("chatSettings.cancelLabel")}
                onPress={() => setDeleteDialogVisible(false)}
                size="compact"
                variant="neutral"
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colores.marronOscuro },
  screen: { flex: 1, backgroundColor: Colores.fondo },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 30 },
  pageHeader: { alignItems: "center", marginTop: 12 },
  heading: { ...EstilosTexto.tituloPantalla, color: Colores.marronOscuro, textAlign: "center" },
  section: { marginTop: 12 },
  sectionLabel: { ...EstilosTexto.cardTitulo, color: Colores.marronOscuro, marginBottom: 5 },
  infoCard: {
    height: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.crema,
    paddingHorizontal: 14,
  },
  infoLabel: { ...EstilosTexto.cardTitulo, color: Colores.marronOscuro },
  infoDate: { ...EstilosTexto.meta, color: Colores.marronTexto, fontSize: 9 },
  participantsCard: {
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.crema,
    overflow: "hidden",
  },
  participantRow: { height: 54, flexDirection: "row", alignItems: "center", paddingHorizontal: 10 },
  avatarFrame: { width: 42, height: 42, alignItems: "center", justifyContent: "center" },
  participantInfo: { flex: 1, marginLeft: 8 },
  participantName: { ...EstilosTexto.cardTitulo, color: Colores.marronOscuro },
  participantLevel: { ...EstilosTexto.meta, color: Colores.marronTexto, fontSize: 9 },
  levelBadge: {
    width: 28,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.dorado,
  },
  levelText: { ...EstilosTexto.cardTitulo, color: Colores.marronOscuro },
  rowDivider: { height: 1, backgroundColor: Colores.marronOscuro },
  deleteButton: {
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
    borderWidth: 2,
    borderColor: Colores.aviso,
    borderRadius: 5,
    backgroundColor: Colores.crema,
  },
  deleteText: { ...EstilosTexto.boton, color: Colores.aviso },
  warningText: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    fontSize: 9,
    lineHeight: 12,
    textAlign: "center",
    marginTop: 6,
  },
  dialogBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(35, 25, 19, 0.68)",
    paddingHorizontal: 16,
  },
  deleteDialog: {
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
