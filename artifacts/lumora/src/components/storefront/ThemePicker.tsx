// @ts-nocheck
import { useState } from "react";
import { Check, Eye, Palette, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { StoreThemeId } from "./StoreHomeFront";

const THEMES = [
  {
    id: "modern" as StoreThemeId,
    name: "عصري",
    nameEn: "Modern",
    desc: "تصميم نظيف وبسيط، مثالي للمتاجر الحديثة",
    bg: "bg-white",
    preview: {
      nav: "bg-white border-b",
      hero: "bg-gradient-to-l from-sky-50 to-white",
      accent: "#0ea5e9",
      cards: "bg-white rounded-2xl border",
    },
    palette: ["#0ea5e9", "#f0f9ff", "#1e293b"],
    badge: "الأكثر شيوعاً",
    badgeColor: "bg-sky-100 text-sky-700",
  },
  {
    id: "elegant" as StoreThemeId,
    name: "فاخر",
    nameEn: "Elegant",
    desc: "خلفية داكنة مع لمسات ذهبية، للمتاجر الراقية",
    bg: "bg-[#0f0f0f]",
    preview: {
      nav: "bg-[#0f0f0f] border-b border-white/10",
      hero: "bg-[#0f0f0f]",
      accent: "#c9a84c",
      cards: "bg-[#1a1a1a] rounded-xl border border-white/10",
    },
    palette: ["#c9a84c", "#0f0f0f", "#1a1a1a"],
    badge: "فاخر",
    badgeColor: "bg-amber-100 text-amber-700",
  },
  {
    id: "bold" as StoreThemeId,
    name: "جريء",
    nameEn: "Bold",
    desc: "ألوان حيّة وجريئة، مثالي للعروض والتخفيضات",
    bg: "bg-gray-950",
    preview: {
      nav: "bg-gray-950 border-b border-white/5",
      hero: "bg-gray-950",
      accent: "#7c3aed",
      cards: "bg-gray-900 rounded-2xl border border-white/10",
    },
    palette: ["#7c3aed", "#f59e0b", "#111827"],
    badge: "مميز",
    badgeColor: "bg-purple-100 text-purple-700",
  },
  {
    id: "classic" as StoreThemeId,
    name: "تقليدي",
    nameEn: "Classic",
    desc: "تصميم كلاسيكي عربي دافئ، موثوق ومألوف",
    bg: "bg-amber-50",
    preview: {
      nav: "bg-white border-b-4",
      hero: "bg-amber-50",
      accent: "#b45309",
      cards: "bg-white rounded-lg border border-amber-100 shadow-sm",
    },
    palette: ["#b45309", "#fef3c7", "#fff"],
    badge: "كلاسيك",
    badgeColor: "bg-orange-100 text-orange-700",
  },
] as const;

interface Props {
  currentTheme: StoreThemeId;
  storeSlug: string;
  onThemeChange?: (theme: StoreThemeId) => void;
}

export function ThemePicker({ currentTheme, storeSlug, onThemeChange }: Props) {
  const [selected, setSelected] = useState<StoreThemeId>(currentTheme);
  const [saving, setSaving] = useState(false);

  const handleSelect = (id: StoreThemeId) => {
    setSelected(id);
  };

  const handleApply = () => {
    setSaving(true);
    setTimeout(() => {
      localStorage.setItem(`store_theme_${storeSlug}`, selected);
      onThemeChange?.(selected);
      setSaving(false);
      toast.success(`تم تطبيق قالب "${THEMES.find((t) => t.id === selected)?.name}" بنجاح ✓`);
    }, 600);
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-teal-100 p-2.5">
          <Palette className="h-5 w-5 text-teal-700" />
        </div>
        <div>
          <h3 className="text-base font-bold text-gray-900">قالب المتجر</h3>
          <p className="text-sm text-gray-500">اختر شكل متجرك أمام العملاء</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {THEMES.map((theme) => (
          <button
            key={theme.id}
            onClick={() => handleSelect(theme.id)}
            className={cn(
              "group relative overflow-hidden rounded-2xl border-2 text-right transition-all hover:shadow-md focus:outline-none",
              selected === theme.id
                ? "border-teal-500 shadow-lg shadow-teal-100"
                : "border-gray-200 hover:border-gray-300"
            )}
          >
            {/* Theme mini preview */}
            <div className={cn("h-36 overflow-hidden", theme.bg)}>
              {/* Fake nav */}
              <div className={cn("flex h-8 items-center justify-between px-3", theme.preview.nav)} style={{ borderColor: theme.preview.accent }}>
                <div className="flex items-center gap-1.5">
                  <div className="h-3 w-3 rounded" style={{ background: theme.preview.accent }} />
                  <div className="h-2 w-12 rounded bg-current opacity-20" />
                </div>
                <div className="flex gap-1">
                  <div className="h-2 w-8 rounded bg-current opacity-10" />
                  <div className="h-2 w-8 rounded bg-current opacity-10" />
                  <div className="h-5 w-12 rounded-full text-[8px] font-bold flex items-center justify-center text-white" style={{ background: theme.preview.accent }}>
                    سلة
                  </div>
                </div>
              </div>

              {/* Fake hero */}
              <div className={cn("px-3 py-2", theme.preview.hero)}>
                <div className="h-3 w-28 rounded" style={{ background: theme.preview.accent, opacity: 0.6 }} />
                <div className="mt-1.5 h-2 w-20 rounded bg-current opacity-10" />
                <div className="mt-2 h-4 w-16 rounded-full text-[7px] font-bold flex items-center justify-center text-white" style={{ background: theme.preview.accent }}>
                  تسوق الآن
                </div>
              </div>

              {/* Fake product cards */}
              <div className="grid grid-cols-3 gap-1.5 px-3 pb-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className={cn("h-10 rounded overflow-hidden", theme.preview.cards)}>
                    <div className="h-6 bg-current opacity-5" />
                    <div className="px-1 py-0.5">
                      <div className="h-1.5 w-full rounded bg-current opacity-10" />
                      <div className="mt-0.5 h-1.5 w-2/3 rounded" style={{ background: theme.preview.accent, opacity: 0.5 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Info */}
            <div className="border-t bg-white p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-2">
                  {/* Color palette dots */}
                  <div className="flex gap-1 mt-0.5">
                    {theme.palette.map((c) => (
                      <div key={c} className="h-3 w-3 rounded-full border border-gray-100 shadow-sm" style={{ background: c }} />
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-gray-900">{theme.name}</p>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", theme.badgeColor)}>
                        {theme.badge}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 text-right leading-snug">{theme.desc}</p>
                  </div>
                </div>
                {selected === theme.id && (
                  <div className="shrink-0 rounded-full p-1 text-white" style={{ background: "#14b8a6" }}>
                    <Check className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            </div>

            {/* Selected glow */}
            {selected === theme.id && (
              <div className="absolute inset-0 rounded-2xl ring-2 ring-teal-500 pointer-events-none" />
            )}
          </button>
        ))}
      </div>

      {/* Preview + Apply */}
      <div className="flex items-center gap-3 pt-2">
        <a
          href={`/${storeSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          <Monitor className="h-4 w-4" />
          معاينة المتجر
        </a>
        <button
          onClick={handleApply}
          disabled={saving || selected === currentTheme}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-sm font-bold text-white transition",
            saving || selected === currentTheme
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-teal-600 hover:bg-teal-700"
          )}
        >
          {saving ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              جاري الحفظ...
            </>
          ) : (
            <>
              <Check className="h-4 w-4" />
              تطبيق القالب
            </>
          )}
        </button>
      </div>
    </div>
  );
}
