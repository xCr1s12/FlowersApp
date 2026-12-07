import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

const COLORES = {
  fondo: "#241A14",
  panel: "rgba(36, 26, 20, 0.88)",
  crema: "#FFF3D6",
  dorado: "#F2B441",
  verde: "#7FB05B",
  blanco: "#FFFFFF",
};

function PermissionMessage({ loading, onRequest }) {
  return (
    <View style={styles.permissionContent}>
      {loading ? (
        <ActivityIndicator size="large" color={COLORES.dorado} />
      ) : (
        <>
          <Text style={styles.permissionTitle}>Permite usar la cámara</Text>
          <Text style={styles.permissionDescription}>
            Necesitamos acceso a la cámara para escanear códigos de tus plantas.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRequest}
            className="active:opacity-[0.85]"
            style={styles.permissionButton}
          >
            <Text style={styles.permissionButtonText}>Dar permiso</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

function ScanFrame() {
  return (
    <View style={styles.scanFrame}>
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />
    </View>
  );
}

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [barcode, setBarcode] = useState(null);

  if (!permission || !permission.granted) {
    return (
      <SafeAreaView style={styles.permissionScreen} edges={["top"]}>
        <StatusBar style="light" />
        <PermissionMessage
          loading={!permission}
          onRequest={requestPermission}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style="light" />
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ["qr", "ean13", "ean8", "code128"],
        }}
        onBarcodeScanned={barcode ? undefined : setBarcode}
      />

      <View pointerEvents="box-none" style={styles.overlay}>
        <View style={styles.heading}>
          <Text style={styles.title}>Escanea una planta</Text>
          <Text style={styles.subtitle}>
            Encuadra su código QR o de barras
          </Text>
        </View>

        <View style={styles.viewfinderArea}>
          <ScanFrame />
        </View>

        <View style={styles.bottomPanel}>
          {barcode ? (
            <>
              <Text style={styles.resultTitle}>Código detectado</Text>
              <Text style={styles.resultValue} numberOfLines={2}>
                {barcode.data}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setBarcode(null)}
                className="active:opacity-[0.85]"
                style={styles.rescanButton}
              >
                <Text style={styles.rescanButtonText}>Escanear otro</Text>
              </Pressable>
            </>
          ) : (
            <Text style={styles.hint}>
              Mantén el código dentro del marco para escanearlo
            </Text>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  permissionScreen: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: COLORES.fondo,
    paddingHorizontal: 32,
  },
  permissionContent: {
    alignItems: "center",
    gap: 14,
  },
  permissionTitle: {
    color: COLORES.crema,
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  permissionDescription: {
    color: COLORES.crema,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  permissionButton: {
    marginTop: 6,
    borderRadius: 8,
    backgroundColor: COLORES.verde,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  permissionButtonText: {
    color: COLORES.blanco,
    fontSize: 15,
    fontWeight: "700",
  },
  screen: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: COLORES.fondo,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
  },
  heading: {
    alignItems: "center",
    gap: 6,
  },
  title: {
    color: COLORES.crema,
    fontSize: 23,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    color: COLORES.crema,
    fontSize: 14,
    textAlign: "center",
  },
  viewfinderArea: {
    width: "100%",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scanFrame: {
    width: "82%",
    maxWidth: 320,
    aspectRatio: 1,
    borderColor: "rgba(255, 243, 214, 0.3)",
    borderWidth: 1,
    borderRadius: 20,
  },
  corner: {
    position: "absolute",
    width: 34,
    height: 34,
    borderColor: COLORES.dorado,
  },
  topLeft: {
    top: -2,
    left: -2,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 18,
  },
  topRight: {
    top: -2,
    right: -2,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 18,
  },
  bottomLeft: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 18,
  },
  bottomRight: {
    right: -2,
    bottom: -2,
    borderRightWidth: 4,
    borderBottomWidth: 4,
    borderBottomRightRadius: 18,
  },
  bottomPanel: {
    width: "100%",
    alignItems: "center",
    gap: 8,
    borderColor: "rgba(255, 243, 214, 0.25)",
    borderWidth: 1,
    borderRadius: 14,
    backgroundColor: COLORES.panel,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  hint: {
    color: COLORES.crema,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  resultTitle: {
    color: COLORES.dorado,
    fontSize: 16,
    fontWeight: "700",
  },
  resultValue: {
    color: COLORES.crema,
    fontSize: 14,
    textAlign: "center",
  },
  rescanButton: {
    marginTop: 4,
    borderRadius: 8,
    backgroundColor: COLORES.verde,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  rescanButtonText: {
    color: COLORES.blanco,
    fontSize: 14,
    fontWeight: "700",
  },
});
