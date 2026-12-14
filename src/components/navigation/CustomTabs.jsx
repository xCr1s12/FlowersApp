import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EstilosTexto } from "../../constants/tema";
import { useTranslation } from "react-i18next";

import HomeIcon from "../../assets/iconos-svg/navegacion/hogar.svg";
import UserIcon from "../../assets/iconos-svg/navegacion/perfil.svg";
import ChestIcon from "../../assets/iconos-svg/navegacion/inventario.svg";
import SproutIcon from "../../assets/iconos-svg/navegacion/jardin.svg";
import CommunityIcon from "../../assets/iconos-svg/navegacion/comunidad.svg";

const COLORS = {
  barBg: "#4A2F21",
  barBorder: "#8F5F40",
  barShine: "#6E4631",
  inactive: "#E8D0A0",
  activeBg: "#5DA84B",
  activeBorder: "#2F6B2A",
  activeText: "#FFF3D6",
};

const iconos = {
  inventario: ChestIcon,
  jardin: SproutIcon,
  index: HomeIcon,
  comunidad: CommunityIcon,
  perfil: UserIcon,
};

function PixelTabBar({ state, descriptors, navigation }) {
  const { t } = useTranslation("common");
  const etiquetas = {
    inventario: t("navigation.collection"),
    jardin: t("navigation.garden"),
    index: t("navigation.home"),
    comunidad: t("navigation.community"),
    perfil: t("navigation.profile"),
  };
  const insets = useSafeAreaInsets();
  const activeRoute = state.routes[state.index];
  const focusedRouteKey = activeRoute?.key;

  return (
    <View style={styles.barContainer}>
      <View style={styles.stripeTop} />
      <View style={styles.stripeShine} />

      <View
        style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}
      >
        {state.routes.map((route) => {
            const focused = focusedRouteKey === route.key;
            const routeNavigation = descriptors[route.key].navigation;
            const Icon = iconos[route.name];
            const color = focused ? COLORS.activeText : COLORS.inactive;
            const onPress = () => {
              const event = routeNavigation?.emit?.({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!focused && !event?.defaultPrevented) {
                routeNavigation.navigate(route.name);
              }
            };

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                accessibilityRole="button"
                accessibilityState={focused ? { selected: true } : {}}
                accessibilityLabel={etiquetas[route.name]}
                className="active:opacity-[0.85]"
                style={styles.tabWrapper}
              >
                <View style={[styles.tab, focused && styles.tabActive]}>
                  <Icon width={32} height={32} opacity={focused ? 1 : 0.8} />
                  <Text style={[styles.label, { color }]} numberOfLines={1}>
                    {etiquetas[route.name]}
                  </Text>
                </View>
              </Pressable>
            );
          })}
      </View>
    </View>
  );
}

export default function CustomTabsLayout() {
  const { t } = useTranslation("common");

  return (
    <Tabs
      tabBar={(props) => <PixelTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: "shift",
        freezeOnBlur: true,
      }}
    >
      <Tabs.Screen name="inventario" options={{ title: t("navigation.inventory") }} />
      <Tabs.Screen name="jardin" options={{ title: t("navigation.garden") }} />
      <Tabs.Screen name="index" options={{ title: t("navigation.home") }} />
      <Tabs.Screen name="comunidad" options={{ title: t("navigation.community") }} />
      <Tabs.Screen name="perfil" options={{ title: t("navigation.profile") }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barContainer: {
    backgroundColor: COLORS.barBg,
  },
  stripeTop: {
    height: 3,
    backgroundColor: COLORS.barBorder,
  },
  stripeShine: {
    height: 2,
    backgroundColor: COLORS.barShine,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: COLORS.barBg,
    paddingTop: 8,
    paddingHorizontal: 6,
  },
  tabWrapper: {
    flex: 1,
    alignItems: "center",
  },
  tab: {
    minWidth: 64,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "transparent",
  },
  tabActive: {
    backgroundColor: COLORS.activeBg,
    borderColor: COLORS.activeBorder,
  },
  label: {
    ...EstilosTexto.meta,
    letterSpacing: 0.3,
  },
});
