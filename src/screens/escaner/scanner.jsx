import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { NavigationBar } from "expo-navigation-bar";
import { useRouter } from "expo-router";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useTranslation } from "react-i18next";

import JarronRecibimiento from "../../components/JarronRecibimiento";
import { Colores } from "../../constants/tema";
import useAppData from "../../context/AppDataContext";
import useKeepsakeApi from "../../hooks/useKeepsakeApi";

const COLORES = {
  fondo: "#241A14",
  panel: "rgba(36, 26, 20, 0.88)",
  crema: "#FFF3D6",
  dorado: "#F2B441",
  verde: "#7FB05B",
  blanco: "#FFFFFF",
};

function PermissionMessage({ loading, onRequest, t }) {
  return (
    <View style={styles.permissionContent}>
      {loading ? (
        <ActivityIndicator size="large" color={COLORES.dorado} />
      ) : (
        <>
          <Text style={styles.permissionTitle}>{t("permission.title")}</Text>
          <Text style={styles.permissionDescription}>
            {t("permission.description")}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRequest}
            className="active:opacity-[0.85]"
            style={styles.permissionButton}
          >
            <Text style={styles.permissionButtonText}>{t("permission.button")}</Text>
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

function extractClaimToken(value) {
  const scannedValue = value.trim();
  if (!scannedValue) return null;

  try {
    const parsed = JSON.parse(scannedValue);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return typeof parsed.token === "string" && parsed.token.trim()
        ? parsed.token.trim()
        : null;
    }
  } catch {
  }

  try {
    const url = new URL(scannedValue);
    const token = url.searchParams.get("token") ?? url.searchParams.get("claimToken");
    if (token?.trim()) return token.trim();
    return null;
  } catch {
  }

  return scannedValue;
}

export default function ScannerScreen() {
  const { t } = useTranslation("escaner");
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const volverAlInventario = () => router.navigate("/inventario");
  const { actualizarRecuerdo, flores } = useAppData();
  const { claimKeepsake, listFlowers } = useKeepsakeApi();
  const [permission, requestPermission] = useCameraPermissions();
  const [barcode, setBarcode] = useState(null);
  const [claimState, setClaimState] = useState(null);
  const [claimedKeepsake, setClaimedKeepsake] = useState(null);
  const [animationFlower, setAnimationFlower] = useState(null);
  const [animationWarning, setAnimationWarning] = useState("");
  const [claimError, setClaimError] = useState("");
  const claimInProgress = useRef(false);

  const resetScanner = () => {
    claimInProgress.current = false;
    setBarcode(null);
    setClaimState(null);
    setClaimedKeepsake(null);
    setAnimationFlower(null);
    setAnimationWarning("");
    setClaimError("");
  };

  const handleBarcodeScanned = async (result) => {
    if (claimInProgress.current) return;
    claimInProgress.current = true;
    setBarcode(result);
    setClaimState("loading");

    try {
      const token = extractClaimToken(result.data);
      if (!token) {
        throw new Error(t("validation.invalidQrToken"));
      }

      const keepsake = await claimKeepsake(token);
      actualizarRecuerdo(keepsake);
      setClaimedKeepsake(keepsake);

      const populatedFlower =
        keepsake.flowerId && typeof keepsake.flowerId === "object"
          ? keepsake.flowerId
          : null;
      const flowerId = populatedFlower
        ? populatedFlower._id ?? populatedFlower.id
        : keepsake.flowerId;
      let flower =
        (flowerId == null
          ? null
          : flores.find(
              (item) => String(item._id ?? item.id) === String(flowerId),
            )) ?? populatedFlower;
      let warning = "";

      if (!flower && flowerId != null) {
        try {
          const catalog = await listFlowers();
          flower = catalog.find(
            (item) => String(item._id ?? item.id) === String(flowerId),
          );
        } catch (error) {
          warning =
            error instanceof Error
              ? error.message
              : t("scanner.animation.flowerUnavailable");
        }
      }

      const spriteUrl = flower?.spriteUrl ?? flower?.growthSpriteUrl;
      if (spriteUrl) {
        try {
          const spriteDownloaded = await Image.prefetch(spriteUrl);
          if (spriteDownloaded) {
            setAnimationFlower({
              source: { uri: spriteUrl, width: 1024, height: 512 },
            });
          } else {
            setAnimationFlower(null);
            warning ||= t("scanner.animation.flowerUnavailable");
          }
        } catch (error) {
          setAnimationFlower(null);
          warning ||=
            error instanceof Error
              ? error.message
              : t("scanner.animation.flowerUnavailable");
        }
      } else {
        setAnimationFlower(null);
        warning ||= t("scanner.animation.flowerUnavailable");
      }

      setAnimationWarning(warning);
      setClaimState("animation");
    } catch (error) {
      setClaimError(
        error instanceof Error
          ? error.message
          : t("validation.claimFallbackError"),
      );
      setClaimState("error");
    }
  };

  if (!permission || !permission.granted) {
    return (
      <SafeAreaView style={styles.permissionScreen} edges={["top"]}>
        <StatusBar style="light" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("navigation.backAccessibilityLabel")}
          onPress={volverAlInventario}
          className="active:opacity-[0.85]"
          style={[styles.backButton, styles.permissionBackButton]}
        >
          <Text style={styles.backButtonText}>{t("navigation.backLabel")}</Text>
        </Pressable>
        <PermissionMessage
          loading={!permission}
          onRequest={requestPermission}
          t={t}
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
        onBarcodeScanned={barcode ? undefined : handleBarcodeScanned}
      />

      <View pointerEvents="box-none" style={styles.overlay}>
        <View style={styles.topContent}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("navigation.backAccessibilityLabel")}
            onPress={volverAlInventario}
            className="active:opacity-[0.85]"
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>{t("navigation.backLabel")}</Text>
          </Pressable>
          <View style={styles.heading}>
            <Text style={styles.title}>{t("scanner.title")}</Text>
            <Text style={styles.subtitle}>
              {t("scanner.subtitle")}
            </Text>
          </View>
        </View>

        <View style={styles.viewfinderArea}>
          <ScanFrame />
        </View>

        {claimState !== "animation" && claimState !== "success" ? (
          <View style={styles.bottomPanel}>
            {claimState === "loading" ? (
              <>
                <ActivityIndicator size="large" color={COLORES.dorado} />
                <Text style={styles.hint}>{t("scanner.claiming")}</Text>
              </>
            ) : claimState === "error" ? (
              <>
                <Text style={styles.resultTitle}>{t("scanner.errorTitle")}</Text>
                <Text style={styles.resultValue}>{claimError}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={resetScanner}
                  className="active:opacity-[0.85]"
                  style={styles.rescanButton}
                >
                  <Text style={styles.rescanButtonText}>
                    {t("scanner.tryAgain")}
                  </Text>
                </Pressable>
              </>
            ) : barcode ? (
              <>
                <Text style={styles.resultTitle}>{t("scanner.detectedTitle")}</Text>
                <Text style={styles.resultValue} numberOfLines={2}>
                  {barcode.data}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={resetScanner}
                  className="active:opacity-[0.85]"
                  style={styles.rescanButton}
                >
                  <Text style={styles.rescanButtonText}>
                    {t("scanner.scanAnother")}
                  </Text>
                </Pressable>
              </>
            ) : (
              <Text style={styles.hint}>{t("scanner.scanHint")}</Text>
            )}
          </View>
        ) : null}
      </View>
      <Modal
        animationType="fade"
        onRequestClose={() => setClaimState("success")}
        navigationBarTranslucent
        presentationStyle="overFullScreen"
        statusBarTranslucent
        transparent
        visible={claimState === "animation" || claimState === "success"}
      >
        <NavigationBar style="dark" />
        <View
          pointerEvents="none"
          style={[
            styles.systemNavigationBackground,
            { height: insets.bottom },
          ]}
        />
        <JarronRecibimiento
          accessibilityLabel={t("scanner.animation.sceneAccessibilityLabel")}
          flor={animationFlower}
          onFinish={() => setClaimState("success")}
        />
        {claimState === "success" ? (
          <View style={styles.animationActions}>
            <Text style={styles.animationSuccessTitle}>
              {t("scanner.successTitle")}
            </Text>
            <Text style={styles.animationFlowerTitle}>
              {claimedKeepsake?.titleSnapshot ??
                t("scanner.inventoryFallbackTitle")}
            </Text>
            {animationWarning ? (
              <Text style={styles.animationWarning}>{animationWarning}</Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={volverAlInventario}
              className="active:opacity-[0.85]"
              style={styles.rescanButton}
            >
              <Text style={styles.rescanButtonText}>
                {t("scanner.viewInventory")}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={resetScanner}
              className="active:opacity-[0.85]"
              style={styles.secondaryButton}
            >
              <Text style={styles.rescanButtonText}>
                {t("scanner.scanAnother")}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </Modal>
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
  backButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(255, 243, 214, 0.45)",
    borderRadius: 8,
    backgroundColor: COLORES.panel,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  permissionBackButton: {
    position: "absolute",
    top: 12,
    left: 16,
    zIndex: 1,
  },
  backButtonText: {
    color: COLORES.crema,
    fontSize: 14,
    fontWeight: "700",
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
  topContent: {
    width: "100%",
    alignItems: "center",
    gap: 12,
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
  secondaryButton: {
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  animationActions: {
    position: "absolute",
    right: 16,
    bottom: 24,
    left: 16,
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 243, 214, 0.35)",
    borderRadius: 16,
    backgroundColor: COLORES.panel,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  systemNavigationBackground: {
    position: "absolute",
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: Colores.marronOscuro,
  },
  animationSuccessTitle: {
    color: COLORES.dorado,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  animationFlowerTitle: {
    color: COLORES.crema,
    fontSize: 17,
    textAlign: "center",
  },
  animationWarning: {
    color: COLORES.crema,
    fontSize: 14,
    textAlign: "center",
  },

  rescanButtonText: {
    color: COLORES.blanco,
    fontSize: 14,
    fontWeight: "700",
  },
});
