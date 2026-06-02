// @ts-nocheck
import { Link } from "wouter";
import { ShoppingCart, Search, Heart, ArrowLeft, Star, Truck, ShieldCheck, Headphones, Tag } from "lucide-react";

interface Props {
  store: any;
  products: any[];
  categories: any[];
  onAddToCart: (product: any) => void;
  storeSlug: string;
}

export function ModernTheme({ store, products, categories, onAddToCart, storeSlug }: Props) {
  const primaryColor = store?.settings?.theme?.primaryColor ?? "#0ea5e9";
  const featuredProducts = products.slice(0, 8);
  const newArrivals = products.slice(0, 4);

  return (
    <div className="min-h-screen bg-white font-sans" dir="rtl">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            {store.logo ? (
              <img src={store.logo} alt={store.name} className="h-9 w-9 rounded-xl object-cover" />
            ) : (
              <div className="h-9 w-9 rounded-xl" style={{ background: primaryColor }} />
            )}
            <span className="text-xl font-bold text-gray-900">{store.name}</span>
          </div>

          <div className="hidden flex-1 max-w-sm mx-8 md:block">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                placeholder="ابحث عن منتج..."
                className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pr-10 pl-4 text-sm focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": primaryColor } as any}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative rounded-full p-2 hover:bg-gray-100">
              <ShoppingCart className="h-5 w-5 text-gray-700" />
            </button>
          </div>
        </div>

        {/* Category pills */}
        {categories.length > 0 && (
          <div className="border-t border-gray-100 px-6 py-2">
            <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button className="shrink-0 rounded-full px-4 py-1.5 text-sm font-medium text-white" style={{ background: primaryColor }}>
                الكل
              </button>
              {categories.map((cat: any) => (
                <button key={cat._id} className="shrink-0 rounded-full border border-gray-200 px-4 py-1.5 text-sm font-medium text-gray-700 hover:border-sky-400 transition-colors">
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-l from-sky-50 to-white py-20 px-6">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <span className="mb-3 inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-600">
              🎉 تسوق الآن
            </span>
            <h1 className="text-5xl font-black leading-tight text-gray-900">
              {store.shortBio ?? `مرحباً بك في ${store.name}`}
            </h1>
            <p className="mt-4 text-lg text-gray-500 max-w-lg">
              {store.description ?? "اكتشف أحدث المنتجات بأفضل الأسعار وجودة لا تُضاهى"}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button className="rounded-full px-8 py-3.5 text-sm font-bold text-white shadow-lg transition hover:opacity-90 active:scale-95" style={{ background: primaryColor }}>
                تسوق الآن
              </button>
              <button className="rounded-full border-2 border-gray-200 px-8 py-3.5 text-sm font-bold text-gray-700 hover:border-gray-300 transition">
                استعرض الفئات
              </button>
            </div>
          </div>
          {store.coverImage && (
            <div className="flex-1">
              <img src={store.coverImage} alt={store.name} className="w-full max-w-md rounded-3xl object-cover shadow-2xl" />
            </div>
          )}
        </div>

        {/* Floating badges */}
        <div className="absolute top-8 left-8 hidden lg:flex flex-col gap-3">
          {[
            { icon: Truck, label: "شحن مجاني" },
            { icon: ShieldCheck, label: "دفع آمن" },
            { icon: Headphones, label: "دعم 24/7" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 shadow-md">
              <Icon className="h-4 w-4" style={{ color: primaryColor }} />
              <span className="text-xs font-semibold text-gray-700">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Products Grid */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">منتجات مميزة</h2>
            <Link href={`/${storeSlug}/products`} className="flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: primaryColor }}>
              عرض الكل <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product: any) => {
              const img = product.images?.find((i: any) => i.isPrimary) ?? product.images?.[0];
              const price = product.discountPrice ?? product.sellingPrice;
              const hasDisc = product.discountPrice && product.discountPrice < product.sellingPrice;
              return (
                <article key={product._id} className="group rounded-2xl border border-gray-100 bg-white overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
                  <Link href={`/${storeSlug}/products/${product.slug}`}>
                    <div className="relative aspect-square overflow-hidden bg-gray-50">
                      {img ? (
                        <img src={img.url} alt={product.name} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Tag className="h-12 w-12 text-gray-200" />
                        </div>
                      )}
                      {hasDisc && (
                        <span className="absolute top-2 right-2 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          -{Math.round(((product.sellingPrice - product.discountPrice) / product.sellingPrice) * 100)}%
                        </span>
                      )}
                      <button
                        onClick={(e) => { e.preventDefault(); onAddToCart(product); }}
                        className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 rounded-full p-2 text-white shadow-md transition-all"
                        style={{ background: primaryColor }}
                      >
                        <ShoppingCart className="h-4 w-4" />
                      </button>
                    </div>
                  </Link>
                  <div className="p-3">
                    <p className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">{product.name}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-base font-black" style={{ color: primaryColor }}>
                        {price?.toLocaleString("ar-EG")} {store.settings?.currency ?? "ر.س"}
                      </span>
                      {hasDisc && (
                        <span className="text-xs text-gray-400 line-through">{product.sellingPrice?.toLocaleString("ar-EG")}</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-gray-50 py-10 px-6 mt-8" dir="rtl">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg" style={{ background: primaryColor }} />
            <span className="font-bold text-gray-800">{store.name}</span>
          </div>
          <p className="text-xs text-gray-400">جميع الحقوق محفوظة © {new Date().getFullYear()} {store.name}</p>
        </div>
      </footer>
    </div>
  );
}
