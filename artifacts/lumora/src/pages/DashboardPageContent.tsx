// @ts-nocheck
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useSession } from "next-auth/react";
import {
  BarChart3, Package, ShoppingCart, Users, Plus, Store, ArrowLeft,
  TrendingUp, Wallet, AlertCircle, Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getMyStoresAction } from "@/actions/stores";

export default function DashboardPageContent({ session }: { session: any }) {
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyStoresAction()
      .then((res) => {
        if (res.success && res.data) setStores(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const user = session?.user;

  const globalStats = [
    {
      title: "إجمالي المتاجر",
      value: stores.length,
      icon: Store,
      color: "text-teal-600",
      bg: "bg-teal-50",
      accent: "border-teal-500",
      href: "/dashboard",
    },
    {
      title: "إجمالي المنتجات",
      value: stores.reduce((s, st) => s + (st.statistics?.totalProducts ?? 0), 0),
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
      accent: "border-blue-500",
      href: "/dashboard",
    },
    {
      title: "إجمالي الطلبات",
      value: stores.reduce((s, st) => s + (st.statistics?.totalOrders ?? 0), 0),
      icon: ShoppingCart,
      color: "text-purple-600",
      bg: "bg-purple-50",
      accent: "border-purple-500",
      href: "/dashboard",
    },
    {
      title: "إجمالي العملاء",
      value: stores.reduce((s, st) => s + (st.statistics?.totalCustomers ?? 0), 0),
      icon: Users,
      color: "text-orange-600",
      bg: "bg-orange-50",
      accent: "border-orange-500",
      href: "/dashboard",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <div className="border-b bg-white px-6 py-5">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                مرحباً، {user?.name ?? "مستخدم"} 👋
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                إليك نظرة عامة على متاجرك اليوم
              </p>
            </div>
            <Link href="/dashboard/create">
              <Button className="gap-2 bg-teal-600 hover:bg-teal-700">
                <Plus className="h-4 w-4" />
                متجر جديد
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {globalStats.map((stat) => (
            <Card key={stat.title} className={`border-r-4 ${stat.accent} transition-shadow hover:shadow-md`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="mt-1 text-2xl font-bold tracking-tight">
                      {stat.value.toLocaleString("ar-EG")}
                    </p>
                  </div>
                  <div className={`shrink-0 rounded-xl p-2.5 ${stat.bg}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stores */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-lg font-semibold">متاجري</CardTitle>
            <Link href="/dashboard/create" className="text-xs font-medium text-teal-600 hover:underline inline-flex items-center gap-1">
              إضافة متجر
              <Plus className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {stores.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 rounded-full bg-gray-100 p-4">
                  <Store className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">لا يوجد متاجر حتى الآن</h3>
                <p className="mt-1 text-sm text-gray-500">أنشئ متجرك الأول وابدأ البيع الآن</p>
                <Link href="/dashboard/create" className="mt-4">
                  <Button className="gap-2 bg-teal-600 hover:bg-teal-700">
                    <Plus className="h-4 w-4" /> إنشاء متجر
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {stores.map((store) => (
                  <div key={store._id} className="group rounded-xl border bg-card p-4 transition-all hover:border-teal-200 hover:shadow-sm">
                    <div className="flex items-start gap-3">
                      {store.logo ? (
                        <img src={store.logo} alt={store.name} className="h-12 w-12 rounded-xl object-cover shrink-0" />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-600">
                          <span className="text-lg font-bold text-white">{store.name.charAt(0)}</span>
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold truncate group-hover:text-teal-700 transition-colors">{store.name}</h3>
                          <Badge variant={store.isActive ? "default" : "secondary"} className="shrink-0 text-[10px]">
                            {store.isActive ? "نشط" : "متوقف"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">/{store.slug}</p>
                        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                          {[
                            { label: "منتجات", val: store.statistics?.totalProducts ?? 0 },
                            { label: "طلبات", val: store.statistics?.totalOrders ?? 0 },
                            { label: "عملاء", val: store.statistics?.totalCustomers ?? 0 },
                          ].map((s) => (
                            <div key={s.label} className="rounded-lg bg-muted/50 px-2 py-1.5">
                              <p className="text-xs text-muted-foreground">{s.label}</p>
                              <p className="text-sm font-semibold tabular-nums">{s.val.toLocaleString("ar-EG")}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-2 border-t pt-3">
                      <Link href={`/dashboard/stores/${store.slug}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full gap-1.5">
                          <BarChart3 className="h-3.5 w-3.5" /> لوحة التحكم
                        </Button>
                      </Link>
                      <Link href={`/${store.slug}`} target="_blank" className="flex-1">
                        <Button variant="ghost" size="sm" className="w-full gap-1.5 text-teal-600">
                          <Store className="h-3.5 w-3.5" /> عرض المتجر
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
