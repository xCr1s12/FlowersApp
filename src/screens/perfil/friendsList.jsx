import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Svg, { Path } from "react-native-svg";

import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar4 from "../../assets/iconos-svg/sprites/avatar-4.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import BackButton from "../../components/navigation/BackButton";
import Button from "../../components/Button";
import FondoDestellos from "../../components/FondoDestellos";
import LogoDialogo from "../../components/LogoDialogo";
import { Colores, EstilosTexto } from "../../constants/tema";
import useFriendships from "../../hooks/useFriendships";
import { useTranslation } from "react-i18next";

const avatars = [Avatar1, Avatar2, Avatar3, Avatar4, Avatar5];

function SearchIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path
        d="m20 20-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
        fill="none"
        stroke={Colores.marronOscuro}
        strokeLinecap="square"
        strokeWidth={2.5}
      />
    </Svg>
  );
}

function FriendRow({ amigo, onRemove }) {
  const { t } = useTranslation("perfil");
  const Avatar = amigo.Avatar;

  return (
    <View style={styles.friendRow}>
      <View style={styles.avatarFrame}>
        <Avatar width={32} height={32} />
      </View>
      <View style={styles.friendInfo}>
        <Text style={styles.friendName}>{amigo.nombre}</Text>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusIndicator,
              amigo.enLinea ? styles.statusOnline : styles.statusOffline,
            ]}
          />
          <Text style={styles.friendStatus} numberOfLines={1}>
            {amigo.estado}
          </Text>
        </View>
      </View>
      <Pressable
        accessibilityLabel={t("friends.remove_accessibility", {
          name: amigo.nombre,
        })}
        accessibilityRole="button"
        className="active:opacity-[0.85]"
        onPress={onRemove}
        style={styles.removeFriendButton}
      >
        <Text style={styles.removeFriendIcon}>×</Text>
      </Pressable>
    </View>
  );
}

export default function FriendsListScreen() {
  const { t } = useTranslation("perfil");
  const router = useRouter();
  const [busqueda, setBusqueda] = useState("");
  const [amigoPorEliminar, setAmigoPorEliminar] = useState(null);
  const {
    friends,
    loading,
    error,
    removeFriend,
  } = useFriendships(undefined, {
    loadCount: false,
    loadPendingRequests: false,
  });
  const listaAmigos = useMemo(
    () =>
      friends.map((friend) => ({
        ...friend,
        id: friend.userId,
        nombre: friend.username?.toUpperCase() ?? "",
        estado: t("friends.friend_status"),
        enLinea: false,
        Avatar: avatars[(friend.avatarId ?? 1) - 1] ?? Avatar1,
      })),
    [friends, t],
  );
  const amigosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase();
    return listaAmigos.filter((amigo) =>
      amigo.nombre.toLocaleLowerCase().includes(termino),
    );
  }, [busqueda, listaAmigos]);

  const confirmarEliminacion = async () => {
    if (!amigoPorEliminar) return;
    try {
      await removeFriend(amigoPorEliminar.friendshipId);
      setAmigoPorEliminar(null);
    } catch (removeError) {
      Alert.alert(
        t("friends.remove_error_title"),
        removeError instanceof Error
          ? removeError.message
          : t("friends.default_error_accessibility"),
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" backgroundColor={Colores.marronOscuro} />
      <View style={styles.screen}>
        <FondoDestellos />
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BackButton
            accessibilityLabel={t("friends.back_accessibility")}
            label={t("friends.back")}
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace("/perfil")
            }
          />

          <View style={styles.pageHeader}>
            <Text style={styles.heading}>{t("friends.title")}</Text>
            <DivisorDecorativo
              width={196}
              height={12}
              style={styles.divider}
            />
          </View>

          <View style={styles.searchBar}>
            <SearchIcon />
            <TextInput
              accessibilityLabel={t("friends.search_accessibility")}
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setBusqueda}
              placeholder={t("friends.search_placeholder")}
              placeholderTextColor={Colores.placeholder}
              returnKeyType="search"
              style={styles.searchInput}
              value={busqueda}
            />
            {busqueda.length > 0 ? (
              <Pressable
                accessibilityLabel={t("friends.clear_search_accessibility")}
                accessibilityRole="button"
                onPress={() => setBusqueda("")}
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>×</Text>
              </Pressable>
            ) : null}
          </View>

          <Text style={styles.sectionTitle}>{t("friends.section_title")}</Text>
          <View style={styles.friendList}>
            {amigosFiltrados.map((amigo, index) => (
              <View
                key={amigo.id}
                style={[
                  styles.friendRowWrapper,
                  index < amigosFiltrados.length - 1 && styles.friendRowDivider,
                ]}
              >
                <FriendRow
                  amigo={amigo}
                  onRemove={() => setAmigoPorEliminar(amigo)}
                />
              </View>
            ))}
          </View>

          {loading ? (
            <Text style={styles.emptyState}>{t("friends.loading")}</Text>
          ) : null}
          {error ? (
            <Text accessibilityLiveRegion="polite" style={styles.emptyState}>
              {error}
            </Text>
          ) : null}
          {!loading && !error && amigosFiltrados.length === 0 ? (
            <Text style={styles.emptyState}>
              {busqueda
                ? t("friends.no_search_results")
                : t("friends.empty")}
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            className="active:opacity-[0.85]"
            onPress={() => router.push("/comunidad")}
            style={styles.addFriendsButton}
          >
            <Text style={styles.addFriendsText}>
              {t("friends.find_or_add")}
            </Text>
          </Pressable>
        </ScrollView>
      </View>
      <Modal
        animationType="fade"
        navigationBarTranslucent
        onRequestClose={() => setAmigoPorEliminar(null)}
        statusBarTranslucent
        transparent
        visible={amigoPorEliminar !== null}
      >
        <View style={styles.dialogBackdrop}>
          <View accessibilityViewIsModal style={styles.removeFriendDialog}>
            <LogoDialogo />
            <Text style={styles.dialogTitle}>{t("friends.remove_confirm_title")}</Text>
            <Text style={styles.dialogBody}>
              {t("friends.remove_confirm_body", {
                name: amigoPorEliminar?.nombre,
              })}
            </Text>
            <View style={styles.dialogButtons}>
              <Button
                label={t("friends.remove_confirm")}
                onPress={confirmarEliminacion}
                size="compact"
                variant="danger"
              />
              <Button
                label={t("friends.cancel")}
                onPress={() => setAmigoPorEliminar(null)}
                size="compact"
                variant="neutral"
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colores.marronOscuro,
  },
  screen: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  pageHeader: {
    alignItems: "center",
    marginTop: 10,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    textAlign: "center",
    letterSpacing: 0.4,
  },
  divider: {
    alignSelf: "center",
    marginTop: 6,
    marginBottom: 12,
  },
  searchBar: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 8,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.superficie,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 6,
    paddingLeft: 7,
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    fontSize: 11,
  },
  clearButton: {
    width: 26,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  clearButtonText: {
    color: Colores.marronTexto,
    fontSize: 20,
    lineHeight: 24,
  },
  sectionTitle: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginBottom: 6,
  },
  friendList: {
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    backgroundColor: Colores.crema,
    overflow: "hidden",
  },
  friendRowWrapper: {
    paddingHorizontal: 9,
  },
  friendRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "#E3C990",
  },
  friendRow: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
  },
  avatarFrame: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.superficie,
  },
  friendInfo: {
    flex: 1,
    minWidth: 0,
  },
  friendName: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    fontSize: 10,
    marginBottom: 1,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },
  statusIndicator: {
    width: 6,
    height: 6,
    marginRight: 4,
  },
  statusOnline: {
    backgroundColor: Colores.verdeOscuro,
  },
  statusOffline: {
    backgroundColor: Colores.marronTexto,
  },
  friendStatus: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    fontSize: 9,
    flexShrink: 1,
  },
  removeFriendButton: {
    width: 29,
    height: 29,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    backgroundColor: Colores.superficie,
  },
  removeFriendIcon: {
    color: Colores.aviso,
    fontSize: 24,
    lineHeight: 25,
    marginTop: -2,
  },
  dialogBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(35, 25, 19, 0.68)",
    paddingHorizontal: 16,
  },
  removeFriendDialog: {
    width: "80%",
    maxWidth: 340,
    alignItems: "center",
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    backgroundColor: Colores.superficie,
    padding: 14,
  },
  dialogTitle: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    textAlign: "center",
    marginBottom: 8,
  },
  dialogBody: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    textAlign: "center",
  },
  dialogButtons: {
    width: "100%",
    gap: 8,
    marginTop: 12,
  },
  emptyState: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    paddingVertical: 16,
    textAlign: "center",
  },
  addFriendsButton: {
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 11,
    paddingHorizontal: 8,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    backgroundColor: Colores.crema,
  },
  addFriendsText: {
    ...EstilosTexto.boton,
    color: Colores.marronOscuro,
    fontSize: 11,
    textAlign: "center",
  },
});