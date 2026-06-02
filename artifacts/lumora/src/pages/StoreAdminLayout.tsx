// @ts-nocheck
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams, usePathname } from "@/lib/router-compat";
import { Switch, Route } from "wouter";
import { Loader2 } from "lucide-react";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { getMyStoresAction } from "@/actions/stores";

// Lazy-load store admin sub-pages
import StoreDashboard from "@/app/dashboard/stores/[storeSlug]/page";
import StoreProductsPage from "@/app/dashboard/stores/[storeSlug]/products/page";
import StoreOrdersPage from "@/app/dashboard/stores/[storeSlug]/orders/page";
import StoreSettingsPage from "@/app/dashboard/stores/[storeSlug]/settings/page";

export default function StoreAdminLayout() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams<{ storeSlug: string; rest?: string }>();
  const pathname = usePathname();
  const storeSlug = params?.storeSlug as string;

  const [stores, setStores] = useState<any[]>([]);
  const [storesLoading, setStoresLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    }
  }, [status]);

  useEffect(() => {
    if (status === "authenticated") {
      getMyStoresAction()
        .then((res) => {
          if (res.success && res.data) setStores(res.data);
        })
        .catch(() => {})
        .finally(() => setStoresLoading(false));
    }
  }, [status]);

  if (status === "loading" || storesLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!session) return null;

  const storeList = stores.map((s) => ({
    id: s._id,
    name: s.name,
    slug: s.slug,
    logo: s.logo,
  }));

  const currentStore = stores.find((s) => s.slug === storeSlug);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50" dir="rtl">
      <AdminSidebar storeSlug={storeSlug} stores={storeList} />
      <div className="flex flex-1 flex-col overflow-hidden">
        {currentStore && (
          <AdminHeader user={session.user} />
        )}
        <main className="flex-1 overflow-y-auto p-6">
          <Switch>
            <Route path={`/dashboard/stores/${storeSlug}/products`}>
              <StoreProductsPage params={Promise.resolve({ storeSlug })} searchParams={Promise.resolve({})} />
            </Route>
            <Route path={`/dashboard/stores/${storeSlug}/orders`}>
              <StoreOrdersPage params={Promise.resolve({ storeSlug })} searchParams={Promise.resolve({})} />
            </Route>
            <Route path={`/dashboard/stores/${storeSlug}/settings`}>
              <StoreSettingsPage params={Promise.resolve({ storeSlug })} />
            </Route>
            <Route path={`/dashboard/stores/${storeSlug}`}>
              <StoreDashboard params={Promise.resolve({ storeSlug })} searchParams={Promise.resolve({})} />
            </Route>
            <Route path={`/dashboard/stores/${storeSlug}/:rest*`}>
              <StoreDashboard params={Promise.resolve({ storeSlug })} searchParams={Promise.resolve({})} />
            </Route>
          </Switch>
        </main>
      </div>
    </div>
  );
}
