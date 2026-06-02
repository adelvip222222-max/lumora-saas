// @ts-nocheck
import { Link } from "wouter";
import { ShoppingCart, Phone, Mail, MapPin, ArrowLeft, Tag, Star, ChevronLeft } from "lucide-react";

interface Props {
  store: any;
  products: any[];
  categories: any[];
  onAddToCart: (product: any) => void;
  storeSlug: string;
}

export function ClassicTheme({ store, products, categories, onAddToCart, storeSlug }: Props) {
  const primaryColor = store?.settings?.theme?.primaryColor ?? "#b45309";
  const featuredProducts = products.slice(0, 8);

  return (
    <div className="min-h-screen bg-amber-50 font-sans" dir="rtl" style={{ fontFamily: "'Cairo', 'Tajawal', sans-serif" }}>
      {/* Top contact bar */}
      <div className="bg-amber-900 py-2 px-6 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between text-xs gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            {store.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="h-3 w-3" /> {store.phone}
              </span>
            )}
            {store.email && (
              <span className="flex items-center gap-1.5">
                <Mail className="h-3 w-3" /> {store.email}
              </span>
            )}
          </div>
          <span className="text-amber-200">متجر موثوق منذ سنوات</span>
        </div>
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white border-b-4 shadow-sm" style={{ borderColor: primaryColor }}>
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              {store.logo ? (
                <img src={store.logo} alt={store.name} className="h-12 w-12 rounded object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded text-white text-xl font-black" style={{ background: primaryColor }}>
                  {store.name?.[0]}
                </div>
              )}
              <div>
                <div className="text-xl font-black" style={{ color: primaryColor }}>{store.name}</div>
                {store.shortBio && <div className="text-xs text-amber-700 mt-0.5">{store.shortBio}</div>}
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6">
              {["الرئيسية", "المنتجات", "الفئات", "العروض", "تواصل معنا"].map((item) => (
                <button
                  key={item}
                  className="text-sm font-bold text-amber-900 hover:underline transition"
                  style={{ textDecorationColor: primaryColor }}
                >
                  {item}
                </button>
              ))}
            </div>

            <button className="flex items-center gap-2 rounded px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90" style={{ background: primaryColor }}>
              <ShoppingCart className="h-4 w-4" />
              سلة التسوق
            </button>
          </div>
        </div>

        {/* Category bar */}
        {categories.length > 0 && (
          <div className="border-t border-amber-100 bg-amber-50 px-6 py-2">
            <div className="mx-auto flex max-w-7xl gap-4 overflow-x-auto scrollbar-none">
              {categories.map((cat: any) => (
                <button key={cat._id} className="shrink-0 text-sm font-semibold text-amber-800 hover:underline transition whitespace-nowrap" style={{ textDecorationColor: primaryColor }}>
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Hero banner */}
      <section className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${primaryColor}15, ${primaryColor}05)` }}>
        {store.coverImage ? (
          <div className="relative h-[400px]">
            <img src={store.coverImage} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: `${primaryColor}80` }}>
              <div className="text-center text-white px-6">
                <h1 className="text-5xl font-black drop-shadow-lg">{store.name}</h1>
                {store.shortBio && <p className="mt-3 text-xl text-white/90">{store.shortBio}</p>}
                <button className="mt-8 rounded-full bg-white px-10 py-3.5 text-sm font-black transition hover:bg-amber-50" style={{ color: primaryColor }}>
                  تسوق الآن
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-20 px-6 text-center">
            <h1 className="text-5xl font-black" style={{ color: primaryColor }}>{store.name}</h1>
            <p className="mt-4 text-lg text-amber-800 max-w-xl mx-auto">
              {store.description ?? "مرحباً بكم في متجرنا — نقدم أجود المنتجات بأفضل الأسعار"}
            </p>
            <button className="mt-8 rounded-full px-10 py-3.5 text-sm font-black text-white transition hover:opacity-90" style={{ background: primaryColor }}>
              تسوق الآن
            </button>
          </div>
        )}
      </section>

      {/* Features strip */}
      <div className="bg-white border-b border-amber-100 py-4 px-6">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-center gap-8 text-sm">
          {[
            "✅ منتجات أصلية 100%",
            "🚚 شحن سريع لجميع المناطق",
            "🔒 دفع آمن ومضمون",
            "📞 دعم على مدار الساعة",
          ].map((feat) => (
            <span key={feat} className="font-semibold text-amber-800">{feat}</span>
          ))}
        </div>
      </div>

      {/* Products */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-14">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-1.5 rounded-full" style={{ background: primaryColor }} />
              <h2 className="text-2xl font-black text-amber-900">المنتجات المتاحة</h2>
            </div>
            <Link href={`/${storeSlug}/products`} className="flex items-center gap-1 text-sm font-semibold transition hover:underline" style={{ color: primaryColor }}>
              عرض جميع المنتجات <ChevronLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product: any) => {
              const img = product.images?.find((i: any) => i.isPrimary) ?? product.images?.[0];
              const price = product.discountPrice ?? product.sellingPrice;
              const hasDisc = product.discountPrice && product.discountPrice < product.sellingPrice;
              return (
                <article key={product._id} className="group overflow-hidden rounded-lg border border-amber-100 bg-white shadow-sm transition-all hover:shadow-md">
                  <Link href={`/${storeSlug}/products/${product.slug}`}>
                    <div className="relative aspect-square overflow-hidden bg-amber-50">
                      {img ? (
                        <img src={img.url} alt={product.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Tag className="h-10 w-10 text-amber-200" />
                        </div>
                      )}
                      {hasDisc && (
                        <span className="absolute top-2 right-2 rounded bg-red-600 px-2 py-0.5 text-[10px] font-black text-white">
                          تخفيض -{Math.round(((product.sellingPrice - product.discountPrice) / product.sellingPrice) * 100)}%
                        </span>
                      )}
                    </div>
                  </Link>
                  <div className="p-3 border-t border-amber-50">
                    <p className="text-sm font-bold text-amber-900 line-clamp-2 leading-snug">{product.name}</p>
                    {product.brand && (
                      <p className="mt-0.5 text-[10px] text-amber-600">{product.brand}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <div>
                        <span className="text-base font-black" style={{ color: primaryColor }}>
                          {price?.toLocaleString("ar-EG")}
                        </span>
                        <span className="text-xs text-amber-700 mr-1">{store.settings?.currency ?? "ر.س"}</span>
                        {hasDisc && (
                          <div className="text-[10px] text-gray-400 line-through">{product.sellingPrice?.toLocaleString("ar-EG")}</div>
                        )}
                      </div>
                      <button
                        onClick={() => onAddToCart(product)}
                        className="rounded p-2 text-white transition hover:opacity-80"
                        style={{ background: primaryColor }}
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
      <footer className="border-t-4 py-10 px-6" style={{ background: primaryColor, borderColor: `${primaryColor}dd` }}>
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-8 text-white/90">
          <div>
            <h3 className="text-lg font-black text-white">{store.name}</h3>
            <p className="mt-2 text-sm text-white/70">{store.description ?? ""}</p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-3">تواصل معنا</h4>
            {store.phone && <p className="text-sm flex items-center gap-2 mb-1"><Phone className="h-3.5 w-3.5" />{store.phone}</p>}
            {store.email && <p className="text-sm flex items-center gap-2 mb-1"><Mail className="h-3.5 w-3.5" />{store.email}</p>}
            {store.address && <p className="text-sm flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{store.address}</p>}
          </div>
          <div>
            <h4 className="font-bold text-white mb-3">روابط سريعة</h4>
            {["المنتجات", "الفئات", "سياسة الإرجاع", "تواصل معنا"].map((l) => (
              <p key={l} className="text-sm mb-1 text-white/70 hover:text-white cursor-pointer transition">{l}</p>
            ))}
          </div>
        </div>
        <div className="mt-8 border-t border-white/20 pt-6 text-center text-xs text-white/50">
          © {new Date().getFullYear()} {store.name} — جميع الحقوق محفوظة
        </div>
      </footer>
    </div>
  );
}
