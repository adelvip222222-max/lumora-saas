// @ts-nocheck
import { Link } from "wouter";
import { ShoppingCart, Zap, ArrowLeft, Tag, Flame, Timer } from "lucide-react";

interface Props {
  store: any;
  products: any[];
  categories: any[];
  onAddToCart: (product: any) => void;
  storeSlug: string;
}

export function BoldTheme({ store, products, categories, onAddToCart, storeSlug }: Props) {
  const primaryColor = store?.settings?.theme?.primaryColor ?? "#7c3aed";
  const accent = "#f59e0b";
  const featuredProducts = products.slice(0, 8);
  const hotDeals = products.filter((p: any) => p.discountPrice).slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans" dir="rtl">
      {/* Flash banner */}
      <div className="py-2.5 px-4 text-center text-xs font-bold tracking-widest animate-pulse" style={{ background: accent, color: "#000" }}>
        ⚡ عروض حصرية محدودة الوقت — اطلب الآن!
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-gray-950/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            {store.logo ? (
              <img src={store.logo} alt={store.name} className="h-10 w-10 rounded-2xl object-cover" />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl text-lg font-black" style={{ background: primaryColor }}>
                {store.name?.[0]}
              </div>
            )}
            <div>
              <span className="block text-lg font-black uppercase tracking-wide">{store.name}</span>
              <span className="block text-[10px] text-gray-500">أفضل العروض</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm">
            {categories.slice(0, 4).map((cat: any) => (
              <button key={cat._id} className="font-medium text-gray-300 transition hover:text-white">{cat.name}</button>
            ))}
          </div>

          <button className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-black transition hover:opacity-90" style={{ background: accent }}>
            <ShoppingCart className="h-4 w-4" />
            السلة
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden py-20 px-6">
        {/* BG grid */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
          backgroundSize: "50px 50px"
        }} />
        {/* Glow orbs */}
        <div className="absolute top-0 right-0 h-[500px] w-[500px] rounded-full opacity-20 blur-[120px]" style={{ background: primaryColor }} />
        <div className="absolute bottom-0 left-0 h-[300px] w-[300px] rounded-full opacity-10 blur-[100px]" style={{ background: accent }} />

        <div className="relative mx-auto max-w-7xl flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-right">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-black uppercase" style={{ background: `${primaryColor}30`, color: primaryColor, border: `1px solid ${primaryColor}60` }}>
              <Flame className="h-3.5 w-3.5" /> العروض الأكثر مبيعاً
            </div>
            <h1 className="text-5xl lg:text-7xl font-black leading-tight">
              {store.shortBio ?? <>الأفضل<br />بأقل سعر</>}
            </h1>
            <p className="mt-6 text-lg text-gray-400 max-w-lg">
              {store.description ?? "تسوق بذكاء من مجموعتنا الضخمة بأسعار لا تُقاوم"}
            </p>
            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-4">
              <button className="group relative overflow-hidden rounded-2xl px-8 py-4 text-sm font-black uppercase transition" style={{ background: primaryColor }}>
                <span className="relative z-10">تسوق الآن</span>
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition" />
              </button>
              <button className="rounded-2xl border border-white/10 px-8 py-4 text-sm font-bold uppercase hover:border-white/20 transition">
                شاهد العروض <Zap className="inline h-4 w-4" style={{ color: accent }} />
              </button>
            </div>
          </div>
          {store.coverImage && (
            <div className="flex-1">
              <div className="relative">
                <div className="absolute -inset-4 rounded-3xl opacity-30 blur-xl" style={{ background: primaryColor }} />
                <img src={store.coverImage} alt="" className="relative w-full rounded-3xl object-cover shadow-2xl" />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Hot deals countdown-style section */}
      {hotDeals.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-6 flex items-center gap-3">
            <Flame className="h-6 w-6" style={{ color: accent }} />
            <h2 className="text-2xl font-black uppercase">عروض حارة</h2>
            <div className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold" style={{ background: `${accent}20`, color: accent }}>
              <Timer className="h-3 w-3" /> عروض محدودة
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {hotDeals.map((product: any) => {
              const img = product.images?.find((i: any) => i.isPrimary) ?? product.images?.[0];
              const disc = Math.round(((product.sellingPrice - product.discountPrice) / product.sellingPrice) * 100);
              return (
                <article key={product._id} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gray-900 transition-all hover:border-white/20 hover:-translate-y-1">
                  <div className="absolute top-2 right-2 z-10 rounded-xl px-2 py-1 text-xs font-black text-black" style={{ background: accent }}>
                    -{disc}%
                  </div>
                  <Link href={`/${storeSlug}/products/${product.slug}`}>
                    <div className="aspect-square overflow-hidden bg-gray-800">
                      {img ? (
                        <img src={img.url} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Tag className="h-8 w-8 text-white/20" />
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="p-3">
                    <p className="text-sm font-bold text-white line-clamp-1">{product.name}</p>
                    <p className="mt-1 font-black" style={{ color: accent }}>
                      {product.discountPrice?.toLocaleString("ar-EG")} {store.settings?.currency ?? "ر.س"}
                    </p>
                    <button
                      onClick={() => onAddToCart(product)}
                      className="mt-2 w-full rounded-xl py-2 text-xs font-bold text-black transition hover:opacity-90"
                      style={{ background: primaryColor, color: "#fff" }}
                    >
                      أضف للسلة
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* All Products */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-black uppercase">كل المنتجات</h2>
            <Link href={`/${storeSlug}/products`} className="flex items-center gap-1 text-sm font-bold hover:underline" style={{ color: primaryColor }}>
              عرض الكل <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product: any) => {
              const img = product.images?.find((i: any) => i.isPrimary) ?? product.images?.[0];
              const price = product.discountPrice ?? product.sellingPrice;
              return (
                <article key={product._id} className="group overflow-hidden rounded-2xl border border-white/10 bg-gray-900 transition-all hover:border-white/20">
                  <Link href={`/${storeSlug}/products/${product.slug}`}>
                    <div className="aspect-square overflow-hidden bg-gray-800">
                      {img ? (
                        <img src={img.url} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Tag className="h-8 w-8 text-white/20" />
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="p-3">
                    <p className="text-sm font-semibold text-white line-clamp-2">{product.name}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-black text-sm" style={{ color: primaryColor }}>
                        {price?.toLocaleString("ar-EG")} {store.settings?.currency ?? "ر.س"}
                      </span>
                      <button
                        onClick={() => onAddToCart(product)}
                        className="rounded-lg p-1.5 text-white transition hover:opacity-80"
                        style={{ background: `${primaryColor}40` }}
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-lg font-black uppercase tracking-wide" style={{ color: primaryColor }}>
            {store.name}
          </span>
          <p className="text-xs text-gray-600">© {new Date().getFullYear()} جميع الحقوق محفوظة</p>
        </div>
      </footer>
    </div>
  );
}
