// @ts-ignore
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";
import { ordersApi } from "@/lib/api";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  processing: "#8b5cf6",
  shipped: "#6366f1",
  delivered: "#10b981",
  cancelled: "#ef4444",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EGP",
    minimumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
    new Date(date)
  );
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, activeStore, stores, setActiveStore } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const { data: ordersData, refetch, isLoading } = useQuery({
    queryKey: ["orders", activeStore?.slug],
    queryFn: () => ordersApi.list(activeStore!.slug, { limit: 10 }),
    enabled: !!activeStore?.slug,
  });

  const { data: pendingData } = useQuery({
    queryKey: ["orders-pending", activeStore?.slug],
    queryFn: () => ordersApi.list(activeStore!.slug, { status: "pending", limit: 100 }),
    enabled: !!activeStore?.slug,
  });

  const orders = (ordersData?.data as any)?.orders ?? [];
  const pagination = (ordersData?.data as any)?.pagination;
  const pendingCount = (pendingData?.data as any)?.pagination?.total ?? 0;
  const delivered = orders.filter((o: any) => o.status === "delivered");
  const revenue = delivered.reduce((sum: number, o: any) => sum + (o.total ?? 0), 0);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const s = styles(colors, insets);

  if (!user) {
    return (
      <View style={[s.root, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={s.root}
      contentContainerStyle={s.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 16 }]}>
        <View>
          <Text style={s.greeting}>Good day,</Text>
          <Text style={s.userName}>{user.name}</Text>
        </View>
        <View style={s.avatarCircle}>
          <Text style={s.avatarText}>{user.name?.[0]?.toUpperCase() || "U"}</Text>
        </View>
      </View>

      {/* Store Selector */}
      {stores.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.storePicker}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
        >
          {stores.map((store) => (
            <Pressable
              key={store._id}
              style={[s.storeChip, activeStore?.slug === store.slug && s.storeChipActive]}
              onPress={() => setActiveStore(store)}
            >
              <Text
                style={[
                  s.storeChipText,
                  activeStore?.slug === store.slug && s.storeChipTextActive,
                ]}
              >
                {store.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {!activeStore ? (
        <View style={s.emptyBox}>
          <Feather name="shopping-bag" size={40} color={colors.mutedForeground} />
          <Text style={s.emptyTitle}>No Store Found</Text>
          <Text style={s.emptyText}>
            Create a store on the web app to get started.
          </Text>
        </View>
      ) : (
        <>
          {/* Stats Row */}
          <View style={s.statsRow}>
            <View style={[s.statCard, { backgroundColor: colors.card }]}>
              <View style={[s.statIcon, { backgroundColor: "#fffbeb" }]}>
                <Feather name="clock" size={18} color="#f59e0b" />
              </View>
              <Text style={s.statValue}>{pendingCount}</Text>
              <Text style={s.statLabel}>Pending</Text>
            </View>
            <View style={[s.statCard, { backgroundColor: colors.card }]}>
              <View style={[s.statIcon, { backgroundColor: "#f0fdf4" }]}>
                <Feather name="package" size={18} color="#10b981" />
              </View>
              <Text style={s.statValue}>{pagination?.total ?? 0}</Text>
              <Text style={s.statLabel}>Orders</Text>
            </View>
            <View style={[s.statCard, { backgroundColor: colors.card }]}>
              <View style={[s.statIcon, { backgroundColor: "#fff7ed" }]}>
                <Feather name="trending-up" size={18} color="#f97316" />
              </View>
              <Text style={s.statValue}>{formatCurrency(revenue)}</Text>
              <Text style={s.statLabel}>Revenue</Text>
            </View>
          </View>

          {/* Pending Alert */}
          {pendingCount > 0 && (
            <Pressable
              style={s.pendingBanner}
              onPress={() => router.push("/(tabs)/orders")}
            >
              <Feather name="alert-circle" size={16} color="#92400e" />
              <Text style={s.pendingText}>{pendingCount} orders need attention</Text>
              <Feather name="chevron-right" size={16} color="#92400e" />
            </Pressable>
          )}

          {/* Recent Orders */}
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Recent Orders</Text>
              <Pressable onPress={() => router.push("/(tabs)/orders")}>
                <Text style={s.seeAll}>See all</Text>
              </Pressable>
            </View>

            {isLoading ? (
              <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
            ) : orders.length === 0 ? (
              <View style={s.emptyBox}>
                <Feather name="inbox" size={32} color={colors.mutedForeground} />
                <Text style={s.emptyTitle}>No orders yet</Text>
              </View>
            ) : (
              <View style={s.orderList}>
                {orders.slice(0, 8).map((order: any) => (
                  <View
                    key={order._id}
                    style={[s.orderCard, { backgroundColor: colors.card }]}
                  >
                    <View style={s.orderRow}>
                      <View style={s.orderInfo}>
                        <Text style={s.orderNum}>#{order.orderNumber}</Text>
                        <Text style={s.orderCustomer}>
                          {order.shippingAddress?.fullName || "—"}
                        </Text>
                        <Text style={s.orderDate}>{formatDate(order.createdAt)}</Text>
                      </View>
                      <View style={s.orderRight}>
                        <Text style={s.orderAmount}>
                          {formatCurrency(order.total)}
                        </Text>
                        <View
                          style={[
                            s.statusBadge,
                            {
                              backgroundColor:
                                (STATUS_COLORS[order.status] || "#6b7280") + "20",
                            },
                          ]}
                        >
                          <Text
                            style={[
                              s.statusText,
                              {
                                color:
                                  STATUS_COLORS[order.status] || "#6b7280",
                              },
                            ]}
                          >
                            {STATUS_LABELS[order.status] || order.status}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = (colors: any, insets: any) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    content: { paddingBottom: insets.bottom + 100 },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      marginBottom: 16,
    },
    greeting: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    userName: {
      fontSize: 22,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    avatarCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: {
      fontSize: 18,
      fontWeight: "700" as const,
      color: "#fff",
      fontFamily: "Inter_700Bold",
    },
    storePicker: { marginBottom: 20 },
    storeChip: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.card,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    storeChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    storeChipText: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_500Medium",
    },
    storeChipTextActive: { color: "#fff" },
    statsRow: {
      flexDirection: "row",
      gap: 10,
      paddingHorizontal: 20,
      marginBottom: 16,
    },
    statCard: {
      flex: 1,
      borderRadius: 16,
      padding: 14,
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    statIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },
    statValue: {
      fontSize: 16,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    statLabel: {
      fontSize: 11,
      color: colors.mutedForeground,
      marginTop: 2,
      fontFamily: "Inter_400Regular",
    },
    pendingBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginHorizontal: 20,
      marginBottom: 16,
      backgroundColor: "#fffbeb",
      borderWidth: 1,
      borderColor: "#fde68a",
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    pendingText: {
      flex: 1,
      fontSize: 14,
      color: "#92400e",
      fontFamily: "Inter_500Medium",
    },
    section: { paddingHorizontal: 20 },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    seeAll: {
      fontSize: 14,
      color: colors.primary,
      fontFamily: "Inter_500Medium",
    },
    orderList: { gap: 10 },
    orderCard: {
      borderRadius: 14,
      padding: 14,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 1,
    },
    orderRow: { flexDirection: "row", alignItems: "center" },
    orderInfo: { flex: 1 },
    orderNum: {
      fontSize: 15,
      fontWeight: "600" as const,
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    orderCustomer: {
      fontSize: 13,
      color: colors.mutedForeground,
      marginTop: 2,
      fontFamily: "Inter_400Regular",
    },
    orderDate: {
      fontSize: 12,
      color: colors.mutedForeground,
      marginTop: 2,
      fontFamily: "Inter_400Regular",
    },
    orderRight: { alignItems: "flex-end", gap: 6 },
    orderAmount: {
      fontSize: 15,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    statusText: {
      fontSize: 12,
      fontWeight: "600" as const,
      fontFamily: "Inter_600SemiBold",
    },
    emptyBox: {
      alignItems: "center",
      paddingVertical: 32,
      gap: 8,
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: "600" as const,
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    emptyText: {
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: "center",
      fontFamily: "Inter_400Regular",
    },
  });
