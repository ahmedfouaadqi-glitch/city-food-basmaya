import { useEffect, useMemo, useState } from "react";
import { loadCatalog, supabaseConfigured, type Category, type Product } from "./lib/supabase";

const money = new Intl.NumberFormat("ar-IQ", { maximumFractionDigits: 0 });
const formatPrice = (value: number | null | undefined) => value == null ? "السعر عند الطلب" : `${money.format(Number(value))} د.ع`;

function ProductCard({ product }: { product: Product }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = product.image_path || product.image_url;
  return (
    <article className="menu-card">
      <div className="menu-card__media">
        {image && !imageFailed ? (
          <img src={image} alt={product.name_ar} loading="lazy" onError={() => setImageFailed(true)} />
        ) : (
          <div className="menu-card__placeholder" aria-label="لا توجد صورة متاحة">
            <span>مطعمكم</span>
          </div>
        )}
        {product.is_featured && <span className="menu-card__tag">مميز</span>}
      </div>
      <div className="menu-card__body">
        <h3>{product.name_ar}</h3>
        {product.description_ar && <p>{product.description_ar}</p>}
        <div className="menu-card__prices">
          <strong>{formatPrice(product.price_iqd ?? product.base_price)}</strong>
          {product.large_price_iqd != null && <span>الحجم الكبير: {formatPrice(product.large_price_iqd)}</span>}
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadCatalog()
      .then((catalog) => {
        if (!active) return;
        setCategories(catalog.categories);
        setProducts(catalog.products);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : "تعذر تحميل قائمة الطعام");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ar");
    return products.filter((product) => {
      const categoryMatch = activeCategory === "all" || product.category_id === activeCategory;
      const textMatch = !normalized || [product.name_ar, product.name_en, product.description_ar]
        .filter(Boolean).some((value) => String(value).toLocaleLowerCase("ar").includes(normalized));
      return categoryMatch && textMatch;
    });
  }, [products, activeCategory, query]);

  return (
    <main className="mat3amkom-app" dir="rtl">
      <header className="site-header">
        <a className="site-brand" href="/" aria-label="مطعمكم - الرئيسية">
          <img src="/logo.svg" alt="مطعمكم" />
        </a>
        <nav className="site-nav" aria-label="التنقل الرئيسي">
          <a href="#menu">قائمة الطعام</a>
          <a href="#about">عن المطعم</a>
        </nav>
        <a className="header-action" href="#menu">استعرض القائمة <span aria-hidden="true">←</span></a>
      </header>

      <section className="hero-panel">
        <div className="hero-panel__copy">
          <span className="eyebrow">طازج · شهي · يومياً</span>
          <h1>وجبتك المفضلة،<br /><em>على مزاجك.</em></h1>
          <p>تصفح قائمة مطعمكم واختر من الأصناف المتاحة داخل بسماية.</p>
          <a className="primary-action" href="#menu">اكتشف قائمة الطعام <span aria-hidden="true">←</span></a>
        </div>
        <div className="hero-panel__art" aria-hidden="true">
          <div className="hero-panel__ring"><span>مطعمكم</span><i>✦</i></div>
          <b>طازج كل يوم</b>
        </div>
      </section>

      <section className="menu-section" id="menu">
        <div className="section-heading">
          <div>
            <span className="eyebrow eyebrow--dark">اختَر ما تحب</span>
            <h2>قائمة الطعام</h2>
            <p>أصناف مطعمكم المتاحة حالياً.</p>
          </div>
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن وجبتك..." aria-label="ابحث في قائمة الطعام" />
          </label>
        </div>

        <div className="category-list" role="group" aria-label="تصفية حسب التصنيف">
          <button className={activeCategory === "all" ? "category-chip is-active" : "category-chip"} onClick={() => setActiveCategory("all")}>الكل</button>
          {categories.map((category) => (
            <button key={category.id} className={activeCategory === category.id ? "category-chip is-active" : "category-chip"} onClick={() => setActiveCategory(category.id)}>
              {category.name_ar}
            </button>
          ))}
        </div>

        {loading && <div className="catalog-state" role="status">جارٍ تحميل قائمة الطعام...</div>}
        {!loading && error && (
          <div className="catalog-state catalog-state--error" role="alert">
            <strong>تعذر تحميل القائمة</strong>
            <p>{supabaseConfigured ? error : "إعدادات الاتصال بقاعدة البيانات غير موجودة في بيئة التشغيل."}</p>
            <button onClick={() => location.reload()}>إعادة المحاولة</button>
          </div>
        )}
        {!loading && !error && visibleProducts.length === 0 && (
          <div className="catalog-state">لا توجد أصناف مطابقة لبحثك.</div>
        )}
        {!loading && !error && visibleProducts.length > 0 && (
          <div className="product-grid">
            {visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      <footer className="site-footer" id="about">
        <img src="/logo.svg" alt="مطعمكم" />
        <span>بسماية · الدفع عند الاستلام</span>
        <small>© مطعمكم — جميع الحقوق محفوظة</small>
      </footer>
    </main>
  );
}
