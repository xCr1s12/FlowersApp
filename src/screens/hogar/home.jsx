import React from "react";
import {
  Image,
  ImageBackground,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import Animated, { Easing, SlideInUp } from "react-native-reanimated";

import Aviso from "../../components/Aviso";
import { getAuthSession } from "../../data/sessionStorage";
import useKeepsakeApi from "../../hooks/useKeepsakeApi";
import SpriteAnimado from "../../components/SpriteAnimado";
import FlorEnLaMesa from "../../assets/iconos-svg/sprites/flor-en-la-mesa.svg";

const entradaAvisoHogar = SlideInUp.duration(650).easing(
  Easing.out(Easing.cubic),
);
const FLOR_GENERICA = 46;
const MACETA = require("../../assets/maceta/maceta_32x32.png");
const PIXELATED_STYLE =
  Platform.OS === "web" ? { imageRendering: "pixelated" } : undefined;

export default function HomeScreen() {
  const router = useRouter();
  const { listFlowers, listKeepsakes } = useKeepsakeApi();
  const [recuerdosHogar, setRecuerdosHogar] = React.useState([]);
  const [hogarCargado, setHogarCargado] = React.useState(false);
  const [errorHogar, setErrorHogar] = React.useState("");
  const [anchoEscena, setAnchoEscena] = React.useState(0);
  const cargaId = React.useRef(0);
  const mesaVacia =
    hogarCargado && !errorHogar && recuerdosHogar.length === 0;

  const cargarRecuerdos = React.useCallback(async () => {
    const requestId = ++cargaId.current;
    setErrorHogar("");

    try {
      const session = await getAuthSession();
      if (!session) {
        throw new Error("Inicia sesión para cargar los recuerdos del hogar.");
      }

      const [keepsakes, flowers] = await Promise.all([
        listKeepsakes(session.token, { location: "home" }),
        listFlowers(),
      ]);
      const flowersById = new Map(
        flowers.map((flower) => [
          String(flower._id ?? flower.id),
          flower,
        ]),
      );
      const memories = keepsakes.map((keepsake) => {
        const flowerId =
          typeof keepsake.flowerId === "object"
            ? keepsake.flowerId?._id ?? keepsake.flowerId?.id
            : keepsake.flowerId;
        const flower = flowersById.get(String(flowerId));

        return {
          id: keepsake._id ?? keepsake.id,
          title: keepsake.titleSnapshot,
          location: keepsake.location,
          favorite: keepsake.favorite === true,
          image: flower?.imageUrl ? { uri: flower.imageUrl } : undefined,
          imageResizeMode: flower?.imageResizeMode ?? "contain",
          accent: flower?.accentColor,
        };
      });
      if (cargaId.current === requestId) {
        setRecuerdosHogar(memories);
        setHogarCargado(true);
      }
    } catch (error) {
      if (cargaId.current !== requestId) return;
      setErrorHogar(
        error instanceof Error ? error.message : "Inténtalo nuevamente.",
      );
    }
  }, [listFlowers, listKeepsakes]);

  useFocusEffect(
    React.useCallback(() => {
      void cargarRecuerdos();
      return () => {
        cargaId.current += 1;
      };
    }, [cargarRecuerdos]),
  );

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
                  {recuerdo.spriteSheet ? (
                    <SpriteAnimado
                      source={recuerdo.spriteSheet}
                      columnas={4}
                      filas={2}
                      totalFrames={8}
                      inicio={0}
                      fin={7}
                      fps={8}
                      loop
                      pausaEntre={[5000, 12000]}
                      retraso={[1800, 6500]}
                      frameAntes={7}
                      frameDespues={7}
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
                  ) : (
                    <FlorEnLaMesa
                      width={FLOR_GENERICA}
                      height={FLOR_GENERICA}
                      accessibilityLabel={`${recuerdo.title ?? "Flor"} en el hogar`}
                      style={styles.flower}
                    />
                  )}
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
                    onPress: () => void cargarRecuerdos(),
                  },
                ]}
              />
            </View>
          </View>
        ) : null}
        {mesaVacia ? (
          <Animated.View
            entering={entradaAvisoHogar}
            style={styles.noticeContainer}
          >
            <View style={styles.noticeCard}>
              <Aviso
                titulo="Tu mesa está vacía"
                cuerpo="Escanea el código de un amigo o elige una flor de tu inventario para ver recuerdos aquí."
                botones={[
                  {
                    label: "Escanear una flor",
                    onPress: () => router.push("/escaner"),
                  },
                  {
                    label: "Elegir del inventario",
                    onPress: () => router.push("/inventario"),
                    variant: "neutral",
                  },
                ]}
              />
            </View>
          </Animated.View>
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
