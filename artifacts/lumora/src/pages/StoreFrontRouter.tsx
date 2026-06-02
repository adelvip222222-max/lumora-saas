// @ts-nocheck
import { useEffect, useState } from "react";
import { Switch, Route } from "wouter";
import { useParams } from "@/lib/router-compat";
import { Loader2 } from "lucide-react";
import { getStoreBySlugAction } from "@/actions/stores";
import StoreHomeFront from "@/components/storefront/StoreHomeFront";

export default function StoreFrontRouter() {
  const params = useParams<{ storeSlug: string }>();
  const storeSlug = params?.storeSlug as string;
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!storeSlug) return;
    getStoreBySlugAction(storeSlug)
      .then((res) => {
        if (res.success && res.data) {
          setStore(res.data);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [storeSlug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-teal-600" />
      </div>
    );
  }

  if (notFound || !store) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50" dir="rtl">
        <h1 className="text-4xl font-black text-gray-900">404</h1>
        <p className="text-gray-600">هذا المتجر غير موجود أو تم تعطيله</p>
      </div>
    );
  }

  return <StoreHomeFront store={store} storeSlug={storeSlug} />;
}
