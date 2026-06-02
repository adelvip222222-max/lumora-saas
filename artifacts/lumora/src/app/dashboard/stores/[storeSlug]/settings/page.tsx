"use client";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ExternalLink, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { SettingsTabs } from "@/components/admin/settings-tabs";
import { getStoreSettingsAction } from "@/actions/stores";
import type { StoreSettingsData } from "@/components/admin/store-settings-panel";

export default function AdminSettingsPage({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
}) {
  const [storeSlug, setStoreSlug] = useState("");
  const [store, setStore] = useState<StoreSettingsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then(({ storeSlug: s }) => setStoreSlug(s));
  }, [params]);

  useEffect(() => {
    if (!storeSlug) return;
    getStoreSettingsAction(storeSlug).then((result) => {
      if (result.success && result.data) {
        const raw = result.data as any;
        setStore({
          _id: String(raw._id ?? ""),
          slug: String(raw.slug ?? ""),
          name: String(raw.name ?? ""),
          nameEn: String(raw.nameEn ?? ""),
          description: String(raw.description ?? ""),
          descriptionEn: String(raw.descriptionEn ?? ""),
          shortBio: raw.shortBio ? String(raw.shortBio) : "",
          shortBioEn: raw.shortBioEn ? String(raw.shortBioEn) : "",
          logo: raw.logo ? String(raw.logo) : "",
          logoPublicId: raw.logoPublicId ? String(raw.logoPublicId) : "",
          coverImage: raw.coverImage ? String(raw.coverImage) : "",
          coverPublicId: raw.coverPublicId ? String(raw.coverPublicId) : "",
          favicon: raw.favicon ? String(raw.favicon) : "",
          faviconPublicId: raw.faviconPublicId ? String(raw.faviconPublicId) : "",
          email: String(raw.email ?? ""),
          phone: raw.phone ? String(raw.phone) : "",
          address: raw.address ? String(raw.address) : "",
          isActive: Boolean(raw.isActive),
          settings: {
            currency: String(raw.settings?.currency ?? "EGP"),
            language: String(raw.settings?.language ?? "ar"),
            timezone: String(raw.settings?.timezone ?? "Africa/Cairo"),
            dateFormat: String(raw.settings?.dateFormat ?? "DD/MM/YYYY"),
            theme: {
              primaryColor: String(raw.settings?.theme?.primaryColor ?? "#f97316"),
              secondaryColor: String(raw.settings?.theme?.secondaryColor ?? "#10b981"),
            },
          },
          seo: raw.seo,
        });
      } else {
        window.location.replace("/dashboard");
      }
    }).finally(() => setLoading(false));
  }, [storeSlug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!store) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="إعدادات المتجر"
          description={`تخصيص متجر «${store.name}» — الشعار، الألوان، والبيانات`}
        />
        <Link
          href={`/${store.slug}`}
          className="inline-flex items-center gap-1.5 rounded-lg border-2 border-orange-500 px-3 py-1.5 text-sm font-medium text-orange-600 hover:bg-orange-50 transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          معاينة المتجر
        </Link>
      </div>
      <SettingsTabs store={store} storeSlug={storeSlug} />
    </div>
  );
}
