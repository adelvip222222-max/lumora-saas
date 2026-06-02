"use client";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useSession } from "next-auth/react";
import {
  TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package, Users,
  AlertTriangle, Plus, ArrowLeft, BarChart3, Warehouse, Clock, CheckCircle2, Inbox, Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDashboardStatsAction, getSalesDataAction, getTopProductsAction, getLowStockProductsAction } from "@/actions/analytics";
import { getAdminOrdersAction } from "@/actions/orders";
import { formatCurrency, formatDate } from "@/lib/utils";
import { SalesChart } from "@/components/admin/sales-chart";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" | "warning" }> = {
  pending: { label: "قيد الانتظار", variant: "warning" },
  confirmed: { label: "مؤكد", variant: "secondary" },
  processing: { label: "قيد التجهيز", variant: "secondary" },
  shipped: { label: "تم الشحن", variant: "default" },
  delivered: { label: "تم التوصيل", variant: "default" },
  cancelled: { label: "ملغي", variant: "destructive" },
};

function SectionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1">
      {label}<ArrowLeft className="h-3 w-3" />
    </Link>
  );
}

export default function AdminDashboardPage({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
  searchParams?: Promise<Record<string, string>>;
}) {
  const { data: session } = useSession();
  const [storeSlug, setStoreSlug] = useState("");
  const [stats, setStats] = useState<any>(null);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then(({ storeSlug: s }) => setStoreSlug(s));
  }, [params]);

  useEffect(() => {
    if (!storeSlug) return;
    setLoading(true);
    Promise.all([
      getDashboardStatsAction(),
      getSalesDataAction("30d"),
      getAdminOrdersAction(storeSlug, { limit: 5 }),
      getTopProductsAction(5),
      getLowStockProductsAction(),
      getAdminOrdersAction(storeSlug, { status: "pending", limit: 1 }),
    ]).then(([statsRes, salesRes, ordersRes, topRes, lowRes, pendingRes]) => {
      if (statsRes.success) setStats(statsRes.data);
      setSalesData(salesRes.data ?? []);
      if (ordersRes.success) setRecentOrders(ordersRes.data?.orders ?? []);
      setTopProducts(topRes.data ?? []);
      setLowStock(lowRes.data ?? []);
      setPendingCount(pendingRes.success ? pendingRes.data?.pagination?.total ?? 0 : 0);
    }).finally(() => setLoading(false));
  }, [storeSlug]);

  const base = `/dashboard/stores/${storeSlug}`;
  const today = formatDate(new Date());

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  const statCards = stats ? [
    { title: "إجمالي الإيرادات", value: formatCurrency(stats.totalRevenue), change: stats.revenueGrowth, icon: DollarSign, accent: "border-l-green-500", color: "text-green-600", bg: "bg-green-100" },
    { title: "إجمالي الطلبات", value: stats.totalOrders?.toLocaleString("ar-EG"), change: stats.ordersGrowth, icon: ShoppingCart, accent: "border-l-blue-500", color: "text-blue-600", bg: "bg-blue-100" },
    { title: "إجمالي المنتجات", value: stats.totalProducts?.toLocaleString("ar-EG"), change: 0, icon: Package, accent: "border-l-purple-500", color: "text-purple-600", bg: "bg-purple-100" },
    { title: "إجمالي العملاء", value: stats.totalCustomers?.toLocaleString("ar-EG"), change: stats.customersGrowth, icon: Users, accent: "border-l-orange-500", color: "text-orange-600", bg: "bg-orange-100" },
  ] : [];

  const maxSold = topProducts[0]?.soldQuantity ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">لوحة التحكم</h1>
          <p className="text-muted-foreground mt-1">نظرة عامة على أداء متجرك — {today}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { href: `${base}/products/new`, label: "إضافة منتج", icon: Plus, variant: "primary" as const },
            { href: `${base}/orders`, label: "الطلبات", icon: ShoppingCart, variant: "outline" as const },
            { href: `${base}/inventory`, label: "المخزون", icon: Warehouse, variant: "outline" as const },
            { href: `${base}/reports`, label: "التقارير", icon: BarChart3, variant: "outline" as const },
          ].map((a) => (
            <Button key={a.href} variant={a.variant} size="sm" asChild>
              <Link href={a.href}><a.icon className="h-4 w-4 ml-1.5" />{a.label}</Link>
            </Button>
          ))}
        </div>
      </div>

      {pendingCount > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-amber-100 p-2"><Clock className="h-4 w-4 text-amber-600" /></div>
            <div>
              <p className="text-sm font-medium text-amber-900">{pendingCount} {pendingCount === 1 ? "طلب" : "طلبات"} بانتظار المراجعة</p>
              <p className="text-xs text-amber-700/80">راجع الطلبات الجديدة وحدّث حالتها</p>
            </div>
          </div>
          <Button size="sm" variant="outline" className="shrink-0 border-amber-300" asChild>
            <Link href={`${base}/orders?status=pending`}>عرض الطلبات</Link>
          </Button>
        </div>
      )}

      {statCards.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => (
            <Card key={card.title} className={`border-l-4 ${card.accent} transition-shadow hover:shadow-md`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                    <p className="mt-1 text-2xl font-bold tracking-tight">{card.value}</p>
                    {card.change !== 0 && (
                      <div className="mt-2 flex items-center gap-1">
                        {card.change > 0 ? <TrendingUp className="h-3.5 w-3.5 text-green-600" /> : <TrendingDown className="h-3.5 w-3.5 text-destructive" />}
                        <span className={`text-xs font-medium ${card.change > 0 ? "text-green-600" : "text-destructive"}`}>
                          {Math.abs(card.change).toFixed(1)}% مقارنة بالشهر الماضي
                        </span>
                      </div>
                    )}
                  </div>
                  <div className={`shrink-0 rounded-xl p-2.5 ${card.bg}`}>
                    <card.icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <SalesChart data={salesData} title="الإيرادات والطلبات (آخر 30 يوماً)" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base font-semibold">الطلبات الأخيرة</CardTitle>
            <SectionLink href={`${base}/orders`} label="عرض الكل" />
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Inbox className="h-10 w-10 text-muted-foreground/40 mb-3" />
                <p className="text-sm font-medium text-muted-foreground">لا توجد طلبات بعد</p>
              </div>
            ) : (
              <div className="divide-y">
                {recentOrders.map((order) => {
                  const status = statusLabels[order.status] ?? { label: order.status, variant: "outline" as const };
                  return (
                    <Link key={order._id} href={`${base}/orders/${order._id}`}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:bg-muted/40 -mx-2 px-2 rounded-md transition-colors">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">#{order.orderNumber}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{formatDate(order.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant={status.variant}>{status.label}</Badge>
                        <span className="text-sm font-semibold tabular-nums">{formatCurrency(order.total)}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base font-semibold">أفضل المنتجات مبيعاً</CardTitle>
            <SectionLink href={`${base}/products`} label="عرض الكل" />
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Package className="h-10 w-10 text-muted-foreground/40 mb-3" />
                <p className="text-sm font-medium text-muted-foreground">لا توجد بيانات مبيعات</p>
              </div>
            ) : (
              <div className="space-y-4">
                {topProducts.map((product, i) => (
                  <div key={product._id} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <span className="text-sm font-semibold shrink-0 tabular-nums">{formatCurrency(product.revenue)}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, (product.soldQuantity / maxSold) * 100)}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{product.soldQuantity?.toLocaleString("ar-EG")} وحدة مباعة</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            تنبيهات المخزون المنخفض
            {lowStock.length > 0 && <Badge variant="warning">{lowStock.length}</Badge>}
          </CardTitle>
          {lowStock.length > 0 && <SectionLink href={`${base}/inventory`} label="إدارة المخزون" />}
        </CardHeader>
        <CardContent>
          {lowStock.length === 0 ? (
            <div className="flex items-center gap-3 rounded-lg bg-green-50 px-4 py-3">
              <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-800">المخزون بحالة جيدة</p>
                <p className="text-xs text-green-700/80">جميع المنتجات فوق حد التنبيه</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {lowStock.slice(0, 6).map((product) => (
                <div key={product._id} className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
                  </div>
                  <Badge variant={product.stockQuantity === 0 ? "destructive" : "warning"} className="shrink-0">
                    {product.stockQuantity === 0 ? "نفد" : `${product.stockQuantity} متبقي`}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
