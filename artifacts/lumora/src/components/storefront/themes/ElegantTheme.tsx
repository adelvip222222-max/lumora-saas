// @ts-nocheck
import { Link } from "wouter";
import { ShoppingBag, Search, ArrowLeft, Tag, Sparkles, Truck, ShieldCheck, Award } from "lucide-react";

interface Props {
  store: any;
  products: any[];
  categories: any[];
  onAddToCart: (product: any) => void;
  storeSlug: string;
}

export function ElegantTheme({ store, products, categories, onAddToCart, storeSlug }: Props) {
  const goldAccent = "#c9a84c";
  const featuredProducts = products.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white font-sans" dir="rtl">
      {/* Top bar */}
      <div className="bg-[#1a1a1a] py-2 px-6 text-center">
        <p className="text-xs tracking-widest uppercase" style={{ color: goldAccent }}>
          ✦ شحن مجاني على الطلبات فوق 200 ريال ✦
        </p>
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#0f0f0f]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex flex-col items-center">
            {store.logo ? (
              <img src={store.logo} alt={store.name} className="h-10 w-auto object-contain" />
            ) : (
              <>
                <span className="text-2xl font-black tracking-[0.2em] uppercase" style={{ color: goldAccent }}>
                  {store.nameEn ?? store.name}
                </span>
                <div className="mt-1 h-px w-full" style={{ background: `linear-gradient(to right, transparent, ${goldAccent}, transparent)` }} />
              </>
            )}
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {["الرئيسية", "المنتجات", "العروض", "تواصل معنا"].map((item) => (
              <button key={item} className="text-sm font-light tracking-wide text-gray-300 transition-colors hover:text-white" style={{ borderBottom: `1px solid transparent` }}>
                {item}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-300 hover:text-white transition">
              <Search className="h-5 w-5" />
            </button>
            <button className="relative p-2 text-gray-300 hover:text-white transition">
              <ShoppingBag className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative py-32 px-6 overflow-hidden">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-10 blur-3xl" style={{ background: goldAccent }} />
        </div>
        {store.coverImage && (
          <div className="absolute inset-0">
            <img src={store.coverImage} alt="" className="h-full w-full object-cover opacity-20" />
          </div>
        )}

        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-1.5 text-xs tracking-widest uppercase" style={{ color: goldAccent }}>
            <Sparkles className="h-3.5 w-3.5" />
            أفخر المجموعات
          </div>
          <h1 className="mt-4 text-5xl md:text-7xl font-black leading-tight tracking-tight">
            {store.shortBio ?? store.name}
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-base text-gray-400 leading-relaxed">
            {store.description ?? "تجربة تسوق فاخرة لا مثيل لها، منتجات حصرية بجودة استثنائية"}
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              className="rounded-full px-10 py-4 text-sm font-semibold tracking-wider uppercase text-black transition hover:opacity-90"
              style={{ background: `linear-gradient(135deg, ${goldAccent}, #e8c96a)` }}
            >
              اكتشف المجموعة
            </button>
            <button className="rounded-full border border-white/20 px-10 py-4 text-sm font-semibold tracking-wider uppercase text-white transition hover:border-white/40">
              تواصل معنا
            </button>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8 text-center">
            <p className="text-xs tracking-[0.3em] uppercase" style={{ color: goldAccent }}>تصفّح</p>
            <h2 className="mt-2 text-3xl font-bold">الفئات</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 4).map((cat: any) => (
              <button
                key={cat._id}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#1a1a1a] p-6 text-center transition hover:border-white/20"
              >
                {cat.image && (
                  <img src={cat.image} alt={cat.name} className="absolute inset-0 h-full w-full object-cover opacity-20 group-hover:opacity-30 transition" />
                )}
                <span className="relative font-semibold text-white">{cat.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Products */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-10 flex items-center justify-between">
            <div>
              <p className="text-xs tracking-[0.3em] uppercase" style={{ color: goldAccent }}>مجموعتنا</p>
              <h2 className="mt-1 text-3xl font-bold">المنتجات المميزة</h2>
            </div>
            <Link href={`/${storeSlug}/products`} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition">
              عرض الكل <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product: any) => {
              const img = product.images?.find((i: any) => i.isPrimary) ?? product.images?.[0];
              const price = product.discountPrice ?? product.sellingPrice;
              const hasDisc = product.discountPrice && product.discountPrice < product.sellingPrice;
              return (
                <article key={product._id} className="group">
                  <Link href={`/${storeSlug}/products/${product.slug}`}>
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-[#1a1a1a]">
                      {img ? (
                        <img src={img.url} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Tag className="h-10 w-10 text-white/20" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-end p-3 opacity-0 group-hover:opacity-100">
                        <button
                          onClick={(e) => { e.preventDefault(); onAddToCart(product); }}
                          className="w-full rounded-full py-2.5 text-xs font-bold tracking-wider uppercase text-black transition"
                          style={{ background: `linear-gradient(135deg, ${goldAccent}, #e8c96a)` }}
                        >
                          أضف للسلة
                        </button>
                      </div>
                      {hasDisc && (
                        <span className="absolute top-2 right-2 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          خصم
                        </span>
                      )}
                    </div>
                  </Link>
                  <div className="mt-3">
                    <p className="text-sm font-medium text-gray-200 line-clamp-1">{product.name}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-bold" style={{ color: goldAccent }}>
                        {price?.toLocaleString("ar-EG")} {store.settings?.currency ?? "ر.س"}
                      </span>
                      {hasDisc && (
                        <span className="text-xs text-gray-600 line-through">{product.sellingPrice?.toLocaleString("ar-EG")}</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Features */}
      <section className="border-t border-white/5 py-16 px-6">
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Truck, title: "شحن سريع", desc: "توصيل خلال 24-48 ساعة" },
            { icon: ShieldCheck, title: "ضمان الجودة", desc: "منتجات مضمونة 100%" },
            { icon: Award, title: "خدمة متميزة", desc: "فريق دعم على مدار الساعة" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-4">
              <div className="rounded-full p-3 border border-white/10" style={{ borderColor: `${goldAccent}40` }}>
                <Icon className="h-5 w-5" style={{ color: goldAccent }} />
              </div>
              <div>
                <p className="font-semibold text-white">{title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#0a0a0a] py-10 px-6">
        <div className="mx-auto max-w-7xl text-center">
          <p className="text-2xl font-black tracking-[0.3em] uppercase" style={{ color: goldAccent }}>
            {store.nameEn ?? store.name}
          </p>
          <p className="mt-4 text-xs text-gray-600 tracking-widest">
            © {new Date().getFullYear()} جميع الحقوق محفوظة
          </p>
        </div>
      </footer>
    </div>
  );
}
