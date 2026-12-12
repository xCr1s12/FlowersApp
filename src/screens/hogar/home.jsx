import React, { useMemo } from "react";
import {
  Image,
  ImageBackground,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import Aviso from "../../components/Aviso";
import useAppData from "../../context/AppDataContext";
import SpriteAnimado from "../../components/SpriteAnimado";
import { getGrowthFrameIndex } from "../../constants/crecimiento";

const MACETA = require("../../assets/maceta/maceta_32x32.png");
const PIXELATED_STYLE =
  Platform.OS === "web" ? { imageRendering: "pixelated" } : undefined;

export default function HomeScreen() {
  const router = useRouter();
  const { recuerdos, flores, inicializado, error, recargar } = useAppData();
  const floresById = useMemo(
    () => new Map(flores.map((flower) => [String(flower._id ?? flower.id), flower])),
    [flores],
  );
  const recuerdosHogar = useMemo(
    () =>
      recuerdos
        .filter((keepsake) => keepsake.location === "home")
        .map((keepsake) => {
          const flowerId =
            typeof keepsake.flowerId === "object"
              ? keepsake.flowerId?._id ?? keepsake.flowerId?.id
              : keepsake.flowerId;
          const flower = floresById.get(String(flowerId));

          return {
            id: keepsake._id ?? keepsake.id,
            title: keepsake.titleSnapshot,
            location: keepsake.location,
            favorite: keepsake.favorite === true,
            growthStage: keepsake.growthStage,
            growthSpriteSheet: flower?.growthSpriteUrl
              ? { uri: flower.growthSpriteUrl, width: 1024, height: 512 }
              : undefined,
            image: flower?.imageUrl ? { uri: flower.imageUrl } : undefined,
            imageResizeMode: flower?.imageResizeMode ?? "contain",
            accent: flower?.accentColor,
          };
        }),
    [floresById, recuerdos],
  );
  const hogarCargado = inicializado;
  const errorHogar = error ?? "";
  const [anchoEscena, setAnchoEscena] = React.useState(0);
  const mesaVacia =
    hogarCargado && !errorHogar && recuerdosHogar.length === 0;

  return (
    <SafeAreaView className="flex-1 bg-[#4A2F21]" edges={["top"]}>
      <StatusBar style="dark" />
      <ImageBackground
        source={require("../../assets/fondo/Fondo.png")}
        resizeMode="cover"
        onLayout={({ nativeEvent: { layout } }) => {
          setAnchoEscena((anchoActual) =>
            anchoActual === layout.width ? anchoActual : layout.width,
          );
        }}
        style={styles.background}
      >
        {anchoEscena > 0
          ? recuerdosHogar.map((recuerdo, index) => {
              const cantidad = recuerdosHogar.length;
              const indiceFase = getGrowthFrameIndex(recuerdo.growthStage);
              const anchoPlanta = Math.min(
                anchoEscena * 0.13,
                (anchoEscena * 0.58) / cantidad,
              );
              const separacion = anchoPlanta * 1.45;
              const desplazamiento =
                (index - (cantidad - 1) / 2) * separacion;

              return (
                <View
                  key={String(recuerdo.id ?? `recuerdo-hogar-${index}`)}
                  accessibilityLabel={`${recuerdo.title ?? "Flor"} en el hogar`}
                  style={[
                    styles.plant,
                    {
                      width: anchoPlanta,
                      left: "50%",
                      top: "56%",
                      marginLeft: -anchoPlanta / 2 + desplazamiento,
                    },
                  ]}
                >
                  {recuerdo.growthSpriteSheet ? (
                    <SpriteAnimado
                      source={recuerdo.growthSpriteSheet}
                      columnas={4}
                      filas={2}
                      totalFrames={8}
                      inicio={indiceFase}
                      fin={indiceFase}
                      fps={8}
                      loop={false}
                      frameAntes={indiceFase}
                      frameDespues={indiceFase}
                      reproduciendo={false}
                      escala={anchoPlanta / 256}
                      accessibilityLabel={`${recuerdo.title ?? "Flor"} en el hogar`}
                      style={styles.flower}
                    />
                  ) : recuerdo.image ? (
                    <Image
                      source={recuerdo.image}
                      resizeMode="contain"
                      fadeDuration={0}
                      accessibilityLabel={`${recuerdo.title ?? "Flor"} en el hogar`}
                      style={[
                        styles.flowerImage,
                        { width: anchoPlanta, height: anchoPlanta },
                        PIXELATED_STYLE,
                      ]}
                    />
                  ) : null}
                  <Image
                    source={MACETA}
                    resizeMode="stretch"
                    fadeDuration={0}
                    accessibilityLabel="Maceta"
                    style={[
                      styles.pot,
                      {
                        width: anchoPlanta * 0.76,
                        height: anchoPlanta * 0.76,
                      },
                      PIXELATED_STYLE,
                    ]}
                  />
                </View>
              );
            })
          : null}
        {errorHogar ? (
          <View style={styles.noticeContainer}>
            <View style={styles.noticeCard}>
              <Aviso
                titulo="No se pudo cargar el hogar"
                cuerpo={errorHogar}
                botones={[
                  {
                    label: "Reintentar",
                    onPress: () => void recargar(),
                  },
                ]}
              />
            </View>
          </View>
        ) : null}
        {mesaVacia ? (
        <View style={styles.noticeContainer}>
          <View style={styles.noticeCard}>
            <Aviso
              titulo="Tu mesa está vacía"
              cuerpo="Escanea el código de un amigo o elige una flor de tu inventario para ver recuerdos aquí."
              persist
              botones={[
                  {
                    label: "Escanear una flor",
                    onPress: () => router.push("/inventario/escaner"),
                  },
                  {
                    label: "Elegir del inventario",
                    onPress: () => router.push("/inventario"),
                    variant: "neutral",
                  },
                ]}
              />
            </View>
          </View>
        ) : null}
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  plant: {
    position: "absolute",
    alignItems: "center",
    zIndex: 1,
  },
  flower: {
    marginBottom: -8,
  },
  flowerImage: {
    marginBottom: -8,
  },
  pot: {
    zIndex: 1,
  },
  noticeContainer: {
    position: "absolute",
    top: 16,
    left: 24,
    right: 24,
    alignItems: "center",
  },
  noticeCard: {
    width: "100%",
    maxWidth: 340,
  },
});
