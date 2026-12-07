import React from "react";
import { ImageBackground, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import Animated, { SlideInUp } from "react-native-reanimated";

import Aviso from "../../components/Aviso";
import { getCurrentMockMemories } from "../../data/mockData";

let avisoHogarAnimado = false;
const entradaAvisoHogar = SlideInUp.duration(650);

function estaMesaVacia() {
  return !getCurrentMockMemories().some(
    (memory) => memory.enHogar === true,
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const [mesaVacia, setMesaVacia] = React.useState(estaMesaVacia);
  const [animarAviso] = React.useState(
    () => mesaVacia && !avisoHogarAnimado,
  );

  useFocusEffect(
    React.useCallback(() => {
      setMesaVacia(estaMesaVacia());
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
        style={styles.background}
      >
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
