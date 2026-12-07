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
import Animated, { SlideInUp } from "react-native-reanimated";

import Aviso from "../../components/Aviso";
import { getCurrentMockMemories } from "../../data/mockData";
import SpriteAnimado from "../../components/SpriteAnimado";
import FlorEnLaMesa from "../../assets/iconos-svg/sprites/flor-en-la-mesa.svg";

let avisoHogarAnimado = false;
const entradaAvisoHogar = SlideInUp.duration(650);
const FLOR_GENERICA = 46;
const MACETA = require("../../assets/maceta/maceta_32x32.png");
const PIXELATED_STYLE =
  Platform.OS === "web" ? { imageRendering: "pixelated" } : undefined;

function estaMesaVacia() {
  return !getCurrentMockMemories().some(
    (memory) => memory.enHogar === true,
  );
}

function obtenerRecuerdosDelHogar() {
  return getCurrentMockMemories().filter(
    (memory) => memory.enHogar === true,
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const [mesaVacia, setMesaVacia] = React.useState(estaMesaVacia);
  const [recuerdosHogar, setRecuerdosHogar] = React.useState(
    obtenerRecuerdosDelHogar,
  );
  const [anchoEscena, setAnchoEscena] = React.useState(0);
  const [animarAviso] = React.useState(
    () => mesaVacia && !avisoHogarAnimado,
  );

  useFocusEffect(
    React.useCallback(() => {
      setMesaVacia(estaMesaVacia());
      setRecuerdosHogar(obtenerRecuerdosDelHogar());
    }, []),
  );

  React.useEffect(() => {
    if (animarAviso) avisoHogarAnimado = true;
  }, [animarAviso]);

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
        {mesaVacia ? (
          <Animated.View
            entering={animarAviso ? entradaAvisoHogar : undefined}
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
