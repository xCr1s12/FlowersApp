import React from "react";
import { StyleSheet, View } from "react-native";

import Aviso from "./Aviso";

export default function EstadoHogar({
  error,
  vacio,
  recargar,
  abrirEscaner,
  abrirInventario,
  t,
}) {
  if (error) {
    return (
      <View style={styles.noticeContainer}>
        <View style={styles.noticeCard}>
          <Aviso
            titulo={t("loadingError.title")}
            cuerpo={error}
            botones={[
              {
                label: t("loadingError.retry"),
                onPress: () => void recargar(),
              },
            ]}
          />
        </View>
      </View>
    );
  }

  if (!vacio) return null;

  return (
    <View style={styles.noticeContainer}>
      <View style={styles.noticeCard}>
        <Aviso
          titulo={t("empty.title")}
          cuerpo={t("empty.body")}
          persist
          botones={[
            {
              label: t("empty.scanButton"),
              onPress: abrirEscaner,
            },
            {
              label: t("empty.inventoryButton"),
              onPress: abrirInventario,
              variant: "neutral",
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
