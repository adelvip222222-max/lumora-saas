// @ts-nocheck
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { ModernTheme } from "./themes/ModernTheme";
import { ElegantTheme } from "./themes/ElegantTheme";
import { BoldTheme } from "./themes/BoldTheme";
import { ClassicTheme } from "./themes/ClassicTheme";
import { useCartStore } from "@/store/cart-store";

export type StoreThemeId = "modern" | "elegant" | "bold" | "classic";

interface Props {
  store: any;
  storeSlug: string;
}

const THEME_LOCAL_KEY = (slug: string) => `store_theme_${slug}`;

export default function StoreHomeFront({ store, storeSlug }: Props) {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [themeId, setThemeId] = useState<StoreThemeId>("modern");
  const { addItem } = useCartStore();

  // Load saved theme
  useEffect(() => {
    const saved = localStorage.getItem(THEME_LOCAL_KEY(storeSlug));
    if (saved && ["modern", "elegant", "bold", "classic"].includes(saved)) {
      setThemeId(saved as StoreThemeId);
    } else if (store?.settings?.storeTemplate) {
      setThemeId(store.settings.storeTemplate as StoreThemeId);
    }
  }, [storeSlug, store]);

  // Fetch products + categories from existing actions
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { getStoreProducts } = await import("@/lib/store/store-products");
        const { getStoreCategories } = await import("@/lib/store/store-categories");
        const [cats, prodRes] = await Promise.all([
          getStoreCategories(storeSlug).catch(() => []),
          getStoreProducts(storeSlug, { isActive: true, limit: 16, page: 1 }).catch(() => ({ products: [] })),
        ]);
        setCategories(Array.isArray(cats) ? cats : []);
        setProducts(prodRes.products ?? []);
      } catch {
        setCategories([]);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [storeSlug]);

  const handleAddToCart = (product: any) => {
    const img = product.images?.find((i: any) => i.isPrimary) ?? product.images?.[0];
    const price = product.discountPrice ?? product.sellingPrice;
    if (!product.stockQuantity || product.stockQuantity <= 0) {
      toast.error("هذا المنتج غير متوفر حالياً");
      return;
    }
    addItem({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      price,
      quantity: 1,
      image: img?.url ?? "",
      sku: product.sku,
      stock: product.stockQuantity,
    });
    toast.success("تمت إضافة المنتج للسلة ✓");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-teal-600" />
      </div>
    );
  }

  const themeProps = { store, products, categories, onAddToCart: handleAddToCart, storeSlug };

  const themes: Record<StoreThemeId, JSX.Element> = {
    modern: <ModernTheme {...themeProps} />,
    elegant: <ElegantTheme {...themeProps} />,
    bold: <BoldTheme {...themeProps} />,
    classic: <ClassicTheme {...themeProps} />,
  };

  return themes[themeId] ?? themes.modern;
}
