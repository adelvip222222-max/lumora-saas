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
  Image,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";
import { productsApi } from "@/lib/api";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EGP",
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function ProductsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { activeStore } = useAuth();
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const { data, refetch, isLoading } = useQuery({
    queryKey: ["products", activeStore?.slug, search],
    queryFn: () =>
      productsApi.list(activeStore!.slug, { limit: 30, search: search || undefined }),
    enabled: !!activeStore?.slug,
  });

  const products = (data?.data as any)?.products ?? [];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const s = styles(colors, insets);

  function renderProduct({ item }: { item: any }) {
    const inStock = (item.stock ?? 0) > 0;
    return (
      <View style={[s.card, { backgroundColor: colors.card }]}>
        <View style={s.imageBox}>
          {item.images?.[0] ? (
            <Image
              source={{ uri: item.images[0] }}
              style={s.productImage}
              resizeMode="cover"
            />
          ) : (
            <Feather name="image" size={28} color={colors.mutedForeground} />
          )}
        </View>
        <View style={s.info}>
          <Text style={s.name} numberOfLines={1}>
            {item.name}
          </Text>
          {item.category && (
            <Text style={s.category}>{item.category}</Text>
          )}
          <View style={s.row}>
            <Text style={s.price}>{formatCurrency(item.price)}</Text>
            <View
              style={[
                s.stockBadge,
                { backgroundColor: inStock ? "#f0fdf4" : "#fef2f2" },
              ]}
            >
              <View
                style={[
                  s.stockDot,
                  { backgroundColor: inStock ? "#10b981" : "#ef4444" },
                ]}
              />
              <Text
                style={[
                  s.stockText,
                  { color: inStock ? "#065f46" : "#991b1b" },
                ]}
              >
                {inStock ? `${item.stock} in stock` : "Out of stock"}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  if (!activeStore) {
    return (
      <View style={[s.root, { alignItems: "center", justifyContent: "center" }]}>
        <Feather name="shopping-bag" size={40} color={colors.mutedForeground} />
        <Text style={s.emptyTitle}>No store selected</Text>
        <Text style={s.emptyText}>Go to the Dashboard tab to select a store.</Text>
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
          placeholder="Search products..."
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

      <FlatList
        data={products}
        keyExtractor={(item) => item._id}
        renderItem={renderProduct}
        contentContainerStyle={[
          s.list,
          products.length === 0 && s.listEmpty,
        ]}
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
              <Feather name="box" size={40} color={colors.mutedForeground} />
              <Text style={s.emptyTitle}>
                {search ? "No products found" : "No products yet"}
              </Text>
              <Text style={s.emptyText}>
                {search
                  ? "Try a different search term."
                  : "Add products from the web app."}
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
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    searchBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginHorizontal: 20,
      marginBottom: 12,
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
    list: {
      paddingHorizontal: 20,
      paddingBottom: insets.bottom + 100,
    },
    listEmpty: {
      flex: 1,
      justifyContent: "center",
    },
    card: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 14,
      padding: 12,
      gap: 12,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 1,
    },
    imageBox: {
      width: 64,
      height: 64,
      borderRadius: 10,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
    productImage: { width: 64, height: 64 },
    info: { flex: 1, gap: 4 },
    name: {
      fontSize: 15,
      fontWeight: "600" as const,
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    category: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 2,
    },
    price: {
      fontSize: 15,
      fontWeight: "700" as const,
      color: colors.primary,
      fontFamily: "Inter_700Bold",
    },
    stockBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 20,
    },
    stockDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    stockText: {
      fontSize: 11,
      fontWeight: "600" as const,
      fontFamily: "Inter_600SemiBold",
    },
    emptyBox: {
      alignItems: "center",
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
