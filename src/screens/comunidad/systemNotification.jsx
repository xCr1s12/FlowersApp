import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import { SystemNotificationIcon } from "../../components/NotificationCard";
import FondoDestellos from "../../components/FondoDestellos";
import { Colores, EstilosTexto } from "../../constants/tema";

function getDefaultNotification(t) {
  return {
    name: t("systemNotification.defaultName"),
    description: t("systemNotification.defaultDescription"),
    detail: t("systemNotification.defaultDetail"),
    time: t("systemNotification.defaultTime"),
  };
}

function getTextParam(value, fallback) {
  return typeof value === "string" ? value : fallback;
}

export default function SystemNotificationScreen() {
  const { t } = useTranslation("comunidad");
  const router = useRouter();
  const params = useLocalSearchParams();
  const defaultNotification = getDefaultNotification(t);
  const notification = {
    name: getTextParam(params.name, defaultNotification.name),
    description: getTextParam(
      params.description,
      defaultNotification.description,
    ),
    detail: getTextParam(params.detail, defaultNotification.detail),
    time: getTextParam(params.time, defaultNotification.time),
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <FondoDestellos />
        <View style={styles.content}>
          <View style={styles.header}>
            <Pressable
              accessibilityLabel={t("systemNotification.backAccessibility")}
              accessibilityRole="button"
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Text style={styles.backArrow}>‹</Text>
            </Pressable>
            <Text style={styles.heading}>{t("systemNotification.pageTitle")}</Text>
          </View>

          <View style={styles.divider}>
            <DivisorDecorativo width={256} height={15} />
          </View>

          <View style={styles.detailCard}>
            <View style={styles.eventIcon}>
              <SystemNotificationIcon size={48} />
            </View>
            <Text style={styles.category}>{t("systemNotification.category")}</Text>
            <Text style={styles.name}>{notification.name}</Text>
            <Text style={styles.description}>{notification.description}</Text>
            <View style={styles.separator} />
            <Text style={styles.detail}>{notification.detail}</Text>
            <Text style={styles.time}>{t("systemNotification.receivedPrefix")}{notification.time}</Text>
          </View>
        </View>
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
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 12,
  },
  header: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
  },
  backArrow: {
    color: Colores.marronOscuro,
    fontFamily: EstilosTexto.tituloPantalla.fontFamily,
    fontSize: 24,
    lineHeight: 27,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    letterSpacing: 0.4,
  },
  divider: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 24,
  },
  detailCard: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 6,
    backgroundColor: Colores.superficie,
  },
  eventIcon: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.dorado,
  },
  category: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginBottom: 7,
    textAlign: "center",
    textTransform: "uppercase",
  },
  name: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    marginBottom: 8,
    textAlign: "center",
    textTransform: "uppercase",
  },
  description: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    textAlign: "center",
  },
  separator: {
    width: "100%",
    height: 2,
    marginVertical: 18,
    backgroundColor: "#E0C89A",
  },
  detail: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    lineHeight: 22,
    textAlign: "center",
  },
  time: {
    ...EstilosTexto.meta,
    color: Colores.placeholder,
    marginTop: 20,
    textAlign: "center",
    textTransform: "uppercase",
  },
});
