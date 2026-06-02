// @ts-ignore
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";
import { ordersApi } from "@/lib/api";

const ALL_STATUSES = [
  { key: "", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

const STATUS_NEXT: Record<string, string | null> = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "shipped",
  shipped: "delivered",
  delivered: null,
  cancelled: null,
};

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  processing: "#8b5cf6",
  shipped: "#6366f1",
  delivered: "#10b981",
  cancelled: "#ef4444",
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EGP",
    minimumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export default function OrdersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { activeStore } = useAuth();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const { data, refetch, isLoading } = useQuery({
    queryKey: ["orders-tab", activeStore?.slug, statusFilter, search],
    queryFn: () =>
      ordersApi.list(activeStore!.slug, {
        limit: 50,
        status: statusFilter || undefined,
        search: search || undefined,
      }),
    enabled: !!activeStore?.slug,
  });

  const mutation = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: string }) =>
      ordersApi.updateStatus(activeStore!.slug, orderId, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders-tab"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["orders-pending"] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
  });

  const orders = (data?.data as any)?.orders ?? [];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  function handleAdvanceStatus(order: any) {
    const next = STATUS_NEXT[order.status];
    if (!next) return;
    Alert.alert(
      "Update Order Status",
      `Mark order #${order.orderNumber} as "${next}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => mutation.mutate({ orderId: order._id, status: next }),
        },
      ]
    );
  }

  const s = styles(colors, insets);

  if (!activeStore) {
    return (
      <View style={[s.root, { alignItems: "center", justifyContent: "center" }]}>
        <Feather name="shopping-bag" size={40} color={colors.mutedForeground} />
        <Text style={s.emptyTitle}>No store selected</Text>
      </View>
    );
  }

  function renderOrder({ item: order }: { item: any }) {
    const next = STATUS_NEXT[order.status];
    const statusColor = STATUS_COLORS[order.status] || "#6b7280";
    return (
      <View style={[s.card, { backgroundColor: colors.card }]}>
        <View style={s.cardHeader}>
          <View>
            <Text style={s.orderNum}>#{order.orderNumber}</Text>
            <Text style={s.date}>{formatDate(order.createdAt)}</Text>
          </View>
          <View>
            <Text style={s.amount}>{formatCurrency(order.total)}</Text>
            <View
              style={[s.badge, { backgroundColor: statusColor + "22" }]}
            >
              <Text style={[s.badgeText, { color: statusColor }]}>
                {order.status}
              </Text>
            </View>
          </View>
        </View>

        <View style={s.divider} />

        <View style={s.cardFooter}>
          <View>
            <Text style={s.customer}>
              {order.shippingAddress?.fullName || "Unknown"}
            </Text>
            {order.items?.length > 0 && (
              <Text style={s.items}>
                {order.items.length} item{order.items.length !== 1 ? "s" : ""}
              </Text>
            )}
          </View>
          {next && (
            <Pressable
              style={[s.advanceBtn, { borderColor: statusColor }]}
              onPress={() => handleAdvanceStatus(order)}
            >
              <Text style={[s.advanceBtnText, { color: statusColor }]}>
                → {next}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={s.root}>
      {/* Search */}
      <View style={[s.searchBox, { marginTop: insets.top + 8 }]}>
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <TextInput
          style={s.searchInput}
          placeholder="Search orders..."
          placeholderTextColor={colors.mutedForeground}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
        />
        {!!search && (
          <Pressable onPress={() => setSearch("")}>
            <Feather name="x" size={16} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      {/* Status Filter */}
      <FlatList
        horizontal
        data={ALL_STATUSES}
        keyExtractor={(item) => item.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.filterRow}
        renderItem={({ item }) => (
          <Pressable
            style={[
              s.filterChip,
              statusFilter === item.key && {
                backgroundColor: colors.primary,
                borderColor: colors.primary,
              },
            ]}
            onPress={() => setStatusFilter(item.key)}
          >
            <Text
              style={[
                s.filterChipText,
                statusFilter === item.key && { color: "#fff" },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        )}
        style={s.filterList}
      />

      <FlatList
        data={orders}
        keyExtractor={(item) => item._id}
        renderItem={renderOrder}
        contentContainerStyle={[s.list, orders.length === 0 && s.listEmpty]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} size="large" />
          ) : (
            <View style={s.emptyBox}>
              <Feather name="inbox" size={40} color={colors.mutedForeground} />
              <Text style={s.emptyTitle}>
                {statusFilter ? `No ${statusFilter} orders` : "No orders yet"}
              </Text>
            </View>
          )
        }
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      />
    </View>
  );
}

const styles = (colors: any, insets: any) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    searchBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginHorizontal: 20,
      marginBottom: 8,
      paddingHorizontal: 14,
      paddingVertical: 10,
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: colors.foreground,
      fontFamily: "Inter_400Regular",
    },
    filterList: { maxHeight: 44 },
    filterRow: {
      gap: 8,
      paddingHorizontal: 20,
      paddingVertical: 4,
      marginBottom: 8,
    },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 20,
      backgroundColor: colors.card,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    filterChipText: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_500Medium",
    },
    list: {
      paddingHorizontal: 20,
      paddingBottom: insets.bottom + 100,
    },
    listEmpty: {
      flex: 1,
      justifyContent: "center",
    },
    card: {
      borderRadius: 14,
      padding: 14,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 1,
    },
    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    orderNum: {
      fontSize: 15,
      fontWeight: "700" as const,
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    date: {
      fontSize: 12,
      color: colors.mutedForeground,
      marginTop: 2,
      fontFamily: "Inter_400Regular",
    },
    amount: {
      fontSize: 15,
      fontWeight: "700" as const,
      color: colors.foreground,
      textAlign: "right",
      fontFamily: "Inter_700Bold",
    },
    badge: {
      alignSelf: "flex-end",
      marginTop: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
    },
    badgeText: {
      fontSize: 12,
      fontWeight: "600" as const,
      textTransform: "capitalize" as const,
      fontFamily: "Inter_600SemiBold",
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 10,
    },
    cardFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    customer: {
      fontSize: 14,
      color: colors.foreground,
      fontFamily: "Inter_500Medium",
    },
    items: {
      fontSize: 12,
      color: colors.mutedForeground,
      marginTop: 2,
      fontFamily: "Inter_400Regular",
    },
    advanceBtn: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1.5,
    },
    advanceBtnText: {
      fontSize: 12,
      fontWeight: "600" as const,
      fontFamily: "Inter_600SemiBold",
      textTransform: "capitalize" as const,
    },
    emptyBox: { alignItems: "center", gap: 8 },
    emptyTitle: {
      fontSize: 16,
      fontWeight: "600" as const,
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
  });
