import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";

import BackButton from "../../components/navigation/BackButton";
import StatusBarBackground from "../../components/StatusBarBackground";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import FondoDestellos from "../../components/FondoDestellos";
import { Colores, EstilosTexto } from "../../constants/tema";
import { useTranslation } from "react-i18next";

function InfoCard({ title, items }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      <View style={styles.cardBody}>
        {items.map((item) => (
          <View key={item} style={styles.item}>
            <Text style={styles.check}>✓</Text>
            <Text style={styles.itemText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function TerminosYPrivacidadScreen() {
  const router = useRouter();
  const { t } = useTranslation("perfil");
  const terminos = t("terminosYprivacidad.terms", { returnObjects: true });
  const privacidad = t("terminosYprivacidad.privacy", { returnObjects: true });

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <FondoDestellos />
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <BackButton
            accessibilityLabel={t("terminosYprivacidad.back_accessibility")}
            label={t("terminosYprivacidad.back")}
            onPress={() => router.back()}
          />

          <Text style={styles.heading}>{t("terminosYprivacidad.title")}</Text>
          <DivisorDecorativo width={238} height={14} />

          <View style={styles.cards}>
            <InfoCard title={t("terminosYprivacidad.terms_title")} items={terminos} />
            <InfoCard title={t("terminosYprivacidad.privacy_title")} items={privacidad} />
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
  },
  cards: {
    alignSelf: "stretch",
    gap: 14,
    marginTop: 18,
  },
  card: {
    alignSelf: "stretch",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    backgroundColor: Colores.crema,
    overflow: "hidden",
  },
  cardHeader: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 10,
    backgroundColor: Colores.verdeOscuro,
    borderBottomWidth: 2,
    borderBottomColor: Colores.marronOscuro,
  },
  cardTitle: {
    ...EstilosTexto.cardTitulo,
    color: "#FFF3D6",
  },
  cardBody: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 42,
    paddingVertical: 5,
  },
  check: {
    ...EstilosTexto.cardTitulo,
    color: Colores.verdeOscuro,
    width: 20,
  },
  itemText: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    flex: 1,
    lineHeight: 18,
  },
});
