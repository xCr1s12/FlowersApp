import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import Aviso from "../../components/Aviso";
import NotificationCard from "../../components/NotificationCard";
import BackButton from "../../components/navigation/BackButton";
import { Colores, EstilosTexto } from "../../constants/tema";

const notificacionesIniciales = [
  {
    id: "lucia",
    variant: "friendship",
    section: "new",
    name: "LUCÍA",
    description: "quiere ser tu amiga",
    time: "Ahora",
    Avatar: Avatar2,
    isNew: true,
  },
  {
    id: "festival-primavera",
    variant: "system",
    section: "new",
    name: "NUEVO EVENTO",
    description: "Festival de primavera: flores caras",
    detail:
      "¡El Festival de Primavera ya comenzó! Visita el jardín para descubrir las flores y actividades especiales de esta temporada.",
    time: "1 h",
    isNew: true,
  },
  {
    id: "pedro",
    variant: "like",
    section: "new",
    name: "PEDRO",
    description: "le dio me gusta a tu jardín",
    time: "8 min",
    Avatar: Avatar1,
    isNew: true,
    hasLike: true,
    viewed: false,
  },
  {
    id: "martin",
    variant: "like",
    section: "viewed",
    name: "MARTÍN",
    description: "le dio me gusta a tu jardín",
    time: "3 h",
    Avatar: Avatar3,
    hasLike: true,
    viewed: true,
  },
  {
    id: "camila",
    variant: "system",
    section: "viewed",
    name: "CAMILA",
    description: "visitó tu jardín",
    time: "ayer",
    Avatar: Avatar1,
  },
  {
    id: "rosa",
    variant: "like",
    section: "viewed",
    name: "ROSA",
    description: "le dio me gusta a tu jardín",
    time: "ayer",
    Avatar: Avatar5,
    hasLike: true,
    viewed: true,
  },
];

export default function NotificationScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(notificacionesIniciales);
  const [solicitudPorAceptar, setSolicitudPorAceptar] = useState(null);

  const removeNotification = (notification) => {
    setNotifications((current) =>
      current.filter((item) => item.id !== notification.id),
    );
  };

  const confirmarSolicitud = () => {
    if (!solicitudPorAceptar) return;

    removeNotification(solicitudPorAceptar);
    setSolicitudPorAceptar(null);
  };

  const markNotificationViewed = (notification) => {
    setNotifications((current) => {
      const selectedNotification = current.find(
        (item) => item.id === notification.id,
      );

      if (!selectedNotification) return current;

      return [
        ...current.filter((item) => item.id !== notification.id),
        {
          ...selectedNotification,
          section: "viewed",
          isNew: false,
          viewed: true,
        },
      ];
    });
  };

  const openSystemNotification = (notification) => {
    router.push({
      pathname: "/notificacion-sistema",
      params: {
        name: notification.name,
        description: notification.description,
        detail: notification.detail,
        time: notification.time,
      },
    });
  };

  const renderNotification = (notification) => (
    <NotificationCard
      key={notification.id}
      notification={notification}
      variant={notification.variant}
      onAccept={setSolicitudPorAceptar}
      onReject={removeNotification}
      onMarkViewed={markNotificationViewed}
      onPress={
        notification.id === "festival-primavera"
          ? openSystemNotification
          : undefined
      }
    />
  );

  const newNotifications = notifications.filter(
    (notification) => notification.section === "new",
  );
  const viewedNotifications = notifications.filter(
    (notification) => notification.section === "viewed",
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <BackButton
            accessibilityLabel="Volver a Comunidad"
            label="VOLVER A COMUNIDAD"
            onPress={() => router.replace("/(tabs)/comunidad")}
          />

          <View style={styles.pageHeader}>
            <Text style={styles.heading}>NOTIFICACIONES</Text>
            <DivisorDecorativo
              width={256}
              height={15}
              style={styles.divider}
            />
          </View>

          <Text style={styles.sectionTitle}>NUEVAS</Text>
          {newNotifications.map(renderNotification)}

          <Text style={[styles.sectionTitle, styles.viewedHeading]}>
            VISTAS
          </Text>
          {viewedNotifications.map(renderNotification)}
        </ScrollView>
        {solicitudPorAceptar ? (
          <View style={styles.noticeContainer}>
            <View style={styles.noticeCard}>
              <Aviso
                titulo="Confirmar solicitud"
                cuerpo={`¿Quieres aceptar la solicitud de amistad de ${solicitudPorAceptar.name}?`}
                persist
                botones={[
                  {
                    label: "CANCELAR",
                    onPress: () => setSolicitudPorAceptar(null),
                    variant: "neutral",
                  },
                  {
                    label: "ACEPTAR",
                    onPress: confirmarSolicitud,
                  },
                ]}
              />
            </View>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colores.marronOscuro,
  },
  screen: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  content: {
    paddingHorizontal: 32,
    paddingTop: 12,
    paddingBottom: 28,
  },
  pageHeader: {
    alignItems: "center",
    marginTop: 10,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    textAlign: "center",
    letterSpacing: 0.4,
  },
  divider: {
    alignSelf: "center",
    marginTop: 6,
    marginBottom: 12,
  },
  sectionTitle: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginBottom: 11,
  },
  viewedHeading: {
    marginTop: 1,
  },
  noticeContainer: {
    position: "absolute",
    top: 16,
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
