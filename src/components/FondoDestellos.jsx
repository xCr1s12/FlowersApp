import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import DestellosAnimados from "./DestellosAnimados";
import {
  DESTELLOS_INVENTARIO,
  TAMANO_DESTELLO,
} from "../constants/destellos";

export default function FondoDestellos() {
  const [dimensions, setDimensions] = useState(null);
  const [listo, setListo] = useState(false);
  const positions = useMemo(() => {
    if (!dimensions) {
      return [];
    }

    return DESTELLOS_INVENTARIO.map(({ top, left }) => ({
      top: (Number.parseFloat(top) / 100) * dimensions.height,
      left: (Number.parseFloat(left) / 100) * dimensions.width,
    }));
  }, [dimensions]);

  useEffect(() => {
    const task = requestIdleCallback(() => setListo(true));
    return () => cancelIdleCallback(task);
  }, []);

  return (
    <View
      onLayout={({ nativeEvent }) => {
        const { width, height } = nativeEvent.layout;
        setDimensions((current) =>
          current?.width === width && current?.height === height
            ? current
            : { width, height },
        );
      }}
      pointerEvents="none"
      style={styles.overlay}
    >
      {listo ? (
        <DestellosAnimados
          positions={positions}
          size={TAMANO_DESTELLO}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
});
