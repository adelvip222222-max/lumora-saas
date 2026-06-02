// @ts-ignore
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, activeStore, stores, logout } = useAuth();
  const s = styles(colors, insets);

  function confirmLogout() {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logout();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.replace("/login");
        },
      },
    ]);
  }

  function MenuRow({
    icon,
    label,
    value,
    onPress,
    danger,
  }: {
    icon: string;
    label: string;
    value?: string;
    onPress?: () => void;
    danger?: boolean;
  }) {
    return (
      <Pressable
        style={({ pressed }) => [s.menuRow, pressed && { opacity: 0.7 }]}
        onPress={onPress}
        disabled={!onPress}
      >
        <View
          style={[
            s.menuIcon,
            {
              backgroundColor: danger ? "#fef2f2" : colors.secondary,
            },
          ]}
        >
          <Feather
            name={icon as any}
            size={18}
            color={danger ? colors.destructive : colors.primary}
          />
        </View>
        <Text
          style={[
            s.menuLabel,
            danger && { color: colors.destructive },
          ]}
        >
          {label}
        </Text>
        {value && <Text style={s.menuValue}>{value}</Text>}
        {onPress && !value && (
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
        )}
      </Pressable>
    );
  }

  return (
    <ScrollView
      style={s.root}
      contentContainerStyle={s.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Avatar + User Info */}
      <View style={[s.profileCard, { backgroundColor: colors.card }]}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{user?.name?.[0]?.toUpperCase() || "?"}</Text>
        </View>
        <Text style={s.name}>{user?.name || "—"}</Text>
        <Text style={s.email}>{user?.email || "—"}</Text>
        <View style={[s.roleBadge, { backgroundColor: colors.primary + "20" }]}>
          <Text style={[s.roleText, { color: colors.primary }]}>
            {user?.role || "owner"}
          </Text>
        </View>
      </View>

      {/* Active Store */}
      <View style={[s.section, { backgroundColor: colors.card }]}>
        <Text style={s.sectionTitle}>Active Store</Text>
        <MenuRow icon="shopping-bag" label={activeStore?.name || "None selected"} />
        <View style={s.storeCount}>
          <Text style={s.storeCountText}>
            {stores.length} store{stores.length !== 1 ? "s" : ""} linked to your account
          </Text>
        </View>
      </View>

      {/* Account */}
      <View style={[s.section, { backgroundColor: colors.card }]}>
        <Text style={s.sectionTitle}>Account</Text>
        <MenuRow icon="user" label="Name" value={user?.name || "—"} />
        <MenuRow icon="mail" label="Email" value={user?.email || "—"} />
        <MenuRow icon="shield" label="Role" value={user?.role || "owner"} />
      </View>

      {/* App Info */}
      <View style={[s.section, { backgroundColor: colors.card }]}>
        <Text style={s.sectionTitle}>App</Text>
        <MenuRow icon="smartphone" label="Version" value="1.0.0" />
        <MenuRow icon="globe" label="Platform" value="SPIDERdev" />
      </View>

      {/* Sign Out */}
      <View style={[s.section, { backgroundColor: colors.card }]}>
        <MenuRow
          icon="log-out"
          label="Sign Out"
          onPress={confirmLogout}
          danger
        />
      </View>

      {/* Footer */}
      <Text style={s.footer}>SPIDERdev Mobile v1.0</Text>
    </ScrollView>
  );
}

const styles = (colors: any, insets: any) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    content: {
      paddingTop: insets.top + 16,
      paddingBottom: insets.bottom + 100,
      gap: 12,
      paddingHorizontal: 20,
    },
    profileCard: {
      borderRadius: 16,
      padding: 24,
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    avatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    avatarText: {
      fontSize: 28,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
    },
    name: {
      fontSize: 20,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    email: {
      fontSize: 14,
      color: colors.mutedForeground,
      marginTop: 4,
      fontFamily: "Inter_400Regular",
    },
    roleBadge: {
      marginTop: 8,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 20,
    },
    roleText: {
      fontSize: 12,
      fontWeight: "600" as const,
      textTransform: "capitalize" as const,
      fontFamily: "Inter_600SemiBold",
    },
    section: {
      borderRadius: 16,
      overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 1,
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: "600" as const,
      color: colors.mutedForeground,
      textTransform: "uppercase" as const,
      letterSpacing: 0.8,
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 4,
      fontFamily: "Inter_600SemiBold",
    },
    menuRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    menuIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    menuLabel: {
      flex: 1,
      fontSize: 15,
      color: colors.foreground,
      fontFamily: "Inter_400Regular",
    },
    menuValue: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    storeCount: {
      paddingHorizontal: 16,
      paddingBottom: 12,
      paddingTop: 4,
    },
    storeCountText: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    footer: {
      textAlign: "center",
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      marginTop: 8,
    },
  });
