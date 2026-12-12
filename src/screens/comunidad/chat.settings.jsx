import React, { useState } from "react";
import {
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
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import Button from "../../components/Button";
import BackButton from "../../components/navigation/BackButton";
import { Colores, EstilosTexto } from "../../constants/tema";

const contactos = {
  rosa: { nombre: "ROSA", Avatar: Avatar5 },
  pedro: { nombre: "PEDRO", Avatar: Avatar1 },
  lucia: { nombre: "LUCÍA", Avatar: Avatar1 },
  martin: { nombre: "MARTÍN", Avatar: Avatar1 },
};

export default function ChatSettingsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = typeof params.id === "string" ? params.id : "rosa";
  const contacto = contactos[id] ?? contactos.rosa;
  const ContactAvatar = contacto.Avatar;
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />
      <View style={styles.screen}>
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
              <Text style={styles.infoDate}>9 NOV 2026</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>PARTICIPANTES · 2</Text>
            <View style={styles.participantsCard}>
              <View style={styles.participantRow}>
                <View style={styles.avatarFrame}>
                  <Avatar1 width={42} height={42} />
                </View>
                <View style={styles.participantInfo}>
                  <Text style={styles.participantName}>ANA</Text>
                  <Text style={styles.participantLevel}>Nivel 3 · Jardinero</Text>
                </View>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelText}>10</Text>
                </View>
              </View>

              <View style={styles.rowDivider} />

              <View style={styles.participantRow}>
                <View style={styles.avatarFrame}>
                  <ContactAvatar width={42} height={42} />
                </View>
                <View style={styles.participantInfo}>
                  <Text style={styles.participantName}>{contacto.nombre}</Text>
                  <Text style={styles.participantLevel}>Nivel 5 · Jardinero</Text>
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
            <Text style={styles.dialogTitle}>¿ELIMINAR ESTE CHAT?</Text>
            <Text style={styles.dialogBody}>
              Se borrarán todos los mensajes de este chat. Esta acción no se
              puede deshacer.
            </Text>
            <View style={styles.dialogButtons}>
              <Button
                label="SÍ, ELIMINAR"
                onPress={() => setDeleteDialogVisible(false)}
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
