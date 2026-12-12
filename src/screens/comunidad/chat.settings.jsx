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
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = typeof params.id === "string" ? params.id : "";
  const name = typeof params.name === "string" ? params.name : "Participante";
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
        "No se pudo borrar el chat",
        error instanceof Error ? error.message : "Inténtalo nuevamente.",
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
            accessibilityLabel="Volver al chat"
            label="VOLVER AL CHAT"
            onPress={() => router.back()}
          />

          <View style={styles.pageHeader}>
            <Text style={styles.heading}>AJUSTES DEL CHAT</Text>
            <DivisorDecorativo width={238} height={14} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>INFORMACIÓN</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>FECHA DE CREACIÓN</Text>
              <Text style={styles.infoDate}>
                {createdAt
                  ? new Date(createdAt).toLocaleDateString("es-CL")
                  : "No disponible"}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>PARTICIPANTES · 2</Text>
            <View style={styles.participantsCard}>
              <View style={styles.participantRow}>
                <View style={styles.avatarFrame}>
                  <OwnAvatar width={42} height={42} />
                </View>
                <View style={styles.participantInfo}>
                  <Text style={styles.participantName}>
                    {user?.username?.toUpperCase() ?? "TÚ"}
                  </Text>
                  <Text style={styles.participantLevel}>Tu cuenta</Text>
                </View>
              </View>

              <View style={styles.rowDivider} />

              <View style={styles.participantRow}>
                <View style={styles.avatarFrame}>
                  <ContactAvatar width={42} height={42} />
                </View>
                <View style={styles.participantInfo}>
                  <Text style={styles.participantName}>{name}</Text>
                  <Text style={styles.participantLevel}>Participante</Text>
                </View>
              </View>
            </View>
          </View>

          <Pressable
            accessibilityLabel="Borrar chat"
            accessibilityRole="button"
            className="active:opacity-[0.8]"
            onPress={() => setDeleteDialogVisible(true)}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteText}>BORRAR CHAT</Text>
          </Pressable>

          <Text style={styles.warningText}>Se borrarán todos los mensajes de este chat. Esta acción no se puede deshacer.</Text>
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
            <Text style={styles.dialogTitle}>¿ELIMINAR ESTE CHAT?</Text>
            <Text style={styles.dialogBody}>
              Se borrarán todos los mensajes de este chat. Esta acción no se
              puede deshacer.
            </Text>
            <View style={styles.dialogButtons}>
              <Button
                label={deleting ? "ELIMINANDO..." : "SÍ, ELIMINAR"}
                onPress={() => void confirmarEliminacion()}
                disabled={deleting}
                size="compact"
                variant="danger"
              />
              <Button
                label="CANCELAR"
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
