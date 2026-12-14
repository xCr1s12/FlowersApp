import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useTranslation } from "react-i18next";

import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import ScanIcon from "../../assets/iconos-svg/navegacion/escaner.svg";
import { Colores, EstilosTexto } from "../../constants/tema";
import Aviso from "../../components/Aviso";
import DestellosAnimados from "../../components/DestellosAnimados";
import InvList from "../../components/invList";
import useInventario from "../../hooks/useInventario";
import {
  DESTELLOS_INVENTARIO,
  TAMANO_DESTELLO,
} from "../../constants/destellos";

const filtros = ["all", "recent", "favorites"];

function parsearFecha(fecha) {
  const m =
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(fecha) ||
    /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!m) return null;

  const [a, b, c] = m.slice(1).map(Number);
  const esIso = m[1].length === 4;
  const [ano, mes, dia] = esIso ? [a, b, c] : [c, b, a];

  return new Date(ano, mes - 1, dia);
}

function esReciente(fecha, dias = 3) {
  const f = parsearFecha(fecha);
  if (!f) return false;

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const limite = new Date(hoy);
  limite.setDate(hoy.getDate() - dias);

  return f >= limite && f <= hoy;
}

export default function InventarioScreen() {
  const { t } = useTranslation("inventario");
  const router = useRouter();
  const [filtroActivo, setFiltroActivo] = useState("all");
  const {
    recuerdos,
    refrescando,
    error,
    inicializado,
    recargar,
  } = useInventario();
  const [errorDescartado, setErrorDescartado] = useState(null);
  const reintentarCarga = () => {
    setErrorDescartado(null);
    void recargar();
  };
  const favorites = recuerdos.filter((item) => item.favorite);
  const cardsVisibles =
    filtroActivo === "recent"
      ? recuerdos.filter((card) => esReciente(card.date))
      : filtroActivo === "favorites"
        ? favorites
        : recuerdos;
  const header = (
    <View style={styles.header}>
      <Text style={styles.heading}>{t("inventory.title")}</Text>
      <DivisorDecorativo width={238} height={14} />
      <View style={styles.filters}>
        {filtros.map((filtro, index) => {
          const isActive = filtro === filtroActivo;
          return (
            <Pressable
              key={filtro}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => setFiltroActivo(filtro)}
              className="active:opacity-[0.85]"
              style={[
                styles.filterButton,
                index === 0
                  ? styles.firstFilterButton
                  : styles.otherFilterButton,
                isActive && styles.activeFilterButton,
              ]}
            >
              <Text
                style={[
                  styles.filterLabel,
                  isActive && styles.activeFilterLabel,
                ]}
              >
                {t(`inventory.filters.${filtro}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} className="flex-1" edges={["top"]}>
      <StatusBar style="light" backgroundColor={Colores.marronOscuro} />

      <View style={styles.screen}>
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.sparkleOverlay]}
        >
          <DestellosAnimados
            positions={DESTELLOS_INVENTARIO}
            size={TAMANO_DESTELLO}
          />
        </View>
        <View style={styles.listLayer}>
          <InvList
            data={cardsVisibles}
            listHeader={header}
            ready={inicializado}
            error={error}
            onCardPress={(card) =>
              router.push({
                pathname: "/inventario/card_detail",
                params: { card: JSON.stringify(card) },
              })
            }
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("inventory.openScannerAccessibilityLabel")}
          onPress={() => router.push("/inventario/escaner")}
          className="active:opacity-[0.85]"
          style={styles.scannerButton}
        >
          <ScanIcon width={32} height={32} />
        </Pressable>
        {error && errorDescartado !== error ? (
          <View style={styles.errorNoticeContainer}>
            <Aviso
              titulo={t("inventory.loadingError.title")}
              cuerpo={error}
              botones={[
                {
                  label: refrescando
                    ? t("inventory.loadingError.retrying")
                    : t("inventory.loadingError.retry"),
                  onPress: reintentarCarga,
                  disabled: refrescando,
                },
                {
                  label: t("inventory.loadingError.cancel"),
                  onPress: () => setErrorDescartado(error),
                  variant: "neutral",
                  disabled: refrescando,
                },
              ]}
            />
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: Colores.marronOscuro,
  },
  screen: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: Colores.fondo,
  },
  sparkleOverlay: {
    zIndex: 0,
  },
  listLayer: {
    flex: 1,
    zIndex: 1,
    elevation: 1,
  },
  scannerButton: {
    position: "absolute",
    right: 18,
    bottom: 20,
    zIndex: 3,
    elevation: 5,
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: Colores.verdeOscuro,
    borderRadius: 30,
    backgroundColor: Colores.verde,
  },
  errorNoticeContainer: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 20,
    zIndex: 2,
  },
  header: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 27,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    textTransform: "none",
    color: Colores.marronOscuro,
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  filters: {
    flexDirection: "row",
    gap: 8,
    marginTop: 7,
  },
  filterButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 26,
    borderWidth: 2,
    borderColor: Colores.marronTexto,
    borderRadius: 4,
    backgroundColor: Colores.crema,
  },
  firstFilterButton: {
    width: 62,
  },
  otherFilterButton: {
    width: 84,
  },
  activeFilterButton: {
    borderColor: Colores.verdeOscuro,
    backgroundColor: Colores.verdeOscuro,
  },
  filterLabel: {
    ...EstilosTexto.boton,
    textTransform: "none",
    color: Colores.marronOscuro,
  },
  activeFilterLabel: {
    color: Colores.superficie,
  },
});
