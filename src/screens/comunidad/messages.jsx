import React, { useMemo, useState } from "react";
import {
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

import MessageCard from "../../components/MessageCard";
import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import BackButton from "../../components/navigation/BackButton";
import { Colores, EstilosTexto } from "../../constants/tema";

const conversaciones = [
  {
    id: "rosa",
    name: "ROSA",
    preview: "¡Gracias por el me gusta!",
    time: "10:24",
    unreadCount: 8,
    Avatar: Avatar5,
    section: "new",
  },
  {
    id: "pedro",
    name: "PEDRO",
    preview: "¿Cómo cuidas tu lirio?",
    time: "9:08",
    unreadCount: 3,
    Avatar: Avatar1,
    section: "new",
  },
  {
    id: "lucia",
    name: "LUCÍA",
    preview: "Mañana te paso unas semillas",
    time: "ayer",
    Avatar: Avatar2,
    section: "previous",
  },
  {
    id: "martin",
    name: "MARTÍN",
    preview: "Qué lindo tu jardín",
    time: "lun",
    Avatar: Avatar3,
    section: "previous",
  },
];

export default function MessagesScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const filteredConversations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return conversaciones.filter(
      ({ name, preview }) =>
        name.toLocaleLowerCase().includes(query) ||
        preview.toLocaleLowerCase().includes(query),
    );
  }, [search]);
  const newConversations = filteredConversations.filter(
    (conversation) => conversation.section === "new",
  );
  const previousConversations = filteredConversations.filter(
    (conversation) => conversation.section === "previous",
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BackButton
            accessibilityLabel="Volver a Comunidad"
            label="VOLVER A COMUNIDAD"
            onPress={() => router.replace("/(tabs)/comunidad")}
          />

          <View style={styles.pageHeader}>
            <Text style={styles.heading}>MENSAJES</Text>
            <DivisorDecorativo
              width={256}
              height={15}
              style={styles.divider}
            />
          </View>

          <View style={styles.searchBar}>
            <Svg
              width={19}
              height={19}
              viewBox="0 0 24 24"
              style={styles.searchIcon}
            >
              <Path
                d="m20 20-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
                fill="none"
                stroke={Colores.marronOscuro}
                strokeLinecap="square"
                strokeWidth={2.5}
              />
            </Svg>
            <TextInput
              accessibilityLabel="Buscar mensajes"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setSearch}
              placeholder="Buscar mensajes..."
              placeholderTextColor={Colores.placeholder}
              returnKeyType="search"
              style={styles.searchInput}
              value={search}
            />
            {search.length > 0 ? (
              <Pressable
                accessibilityLabel="Limpiar búsqueda"
                accessibilityRole="button"
                onPress={() => setSearch("")}
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>×</Text>
              </Pressable>
            ) : null}
          </View>

          {newConversations.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>NUEVOS</Text>
              {newConversations.map((conversation) => (
                <MessageCard
                  key={conversation.id}
                  conversation={conversation}
                  onPress={() =>
                    router.push({
                      pathname: "/comunidad/[id]",
                      params: { id: conversation.id },
                    })
                  }
                />
              ))}
            </View>
          ) : null}

          {previousConversations.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>ANTERIORES</Text>
              {previousConversations.map((conversation) => (
                <MessageCard
                  key={conversation.id}
                  conversation={conversation}
                  onPress={() =>
                    router.push({
                      pathname: "/comunidad/[id]",
                      params: { id: conversation.id },
                    })
                  }
                />
              ))}
            </View>
          ) : null}

          {filteredConversations.length === 0 ? (
            <Text style={styles.emptyState}>No se encontraron mensajes.</Text>
          ) : null}
        </ScrollView>
      </View>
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
    paddingHorizontal: 16,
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
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
    paddingHorizontal: 9,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.superficie,
  },
  searchIcon: {
    marginRight: 7,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 8,
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    fontSize: 12,
  },
  clearButton: {
    width: 28,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  clearButtonText: {
    color: Colores.marronTexto,
    fontSize: 22,
    lineHeight: 26,
  },
  section: {
    marginBottom: 2,
  },
  sectionTitle: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginBottom: 9,
  },
  emptyState: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    paddingVertical: 18,
    textAlign: "center",
  },
});