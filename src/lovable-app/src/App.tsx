import { useEffect, useMemo, useState } from "react";
import { loadCatalog, supabaseConfigured } from "./lib/supabase";
import type { Category, Product } from "./lib/supabase";

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    loadCatalog().then((data) => {
      if (!alive) return;
      setCategories(data.categories); setProducts(data.products);
    }).catch((reason: unknown) => {
      if (alive) setError(reason instanceof Error ? reason.message : "حدث خطأ غير متوقع");
    }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const visible = useMemo(() => products.filter((product) => {
    const inCategory = active === "all" || product.category_id === active;
    return inCategory && product.name_ar.toLocaleLowerCase("ar").includes(query.toLocaleLowerCase("ar"));
  }), [products, active, query]);

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="/" aria-label="لقمة الصفحة الرئيسية"><span className="brand-mark">ل</span><span><b>لقمة</b><small>LUQMA · BASMAYA</small></span></a>
      <nav><a href="#menu">القائمة</a><a href="#about">عن لقمة</a></nav>
      <a className="admin-link" href="/admin">الإدارة</a>
    </header>
    <section className="hero">
      <div><span className="eyebrow">طازج · شهي · يومياً</span><h1>نكهة تحبها،<br/><em>وتوصلك لبابك.</em></h1><p>من مطبخ لقمة إلى بيتك في بسماية. اكتشف قائمتنا واطلب بسهولة.</p><a className="cta" href="#menu">استكشف القائمة <span>←</span></a></div>
      <div className="hero-art" aria-hidden="true"><div className="plate">لقمة</div><span>MADE FRESH</span></div>
    </section>
    <section id="menu" className="menu">
      <div className="section-title"><div><span className="eyebrow">اختياراتنا</span><h2>قائمة الطعام</h2></div><input aria-label="ابحث في القائمة" placeholder="ابحث عن وجبتك..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
      {!supabaseConfigured && <p className="notice">إعدادات Supabase غير موجودة. انسخ .env.example إلى .env.local وأضف بيانات المشروع الحالي.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="filters"><button className={active === "all" ? "selected" : ""} onClick={() => setActive("all")}>الكل</button>{categories.map((category) => <button key={category.id} className={active === category.id ? "selected" : ""} onClick={() => setActive(category.id)}>{category.name_ar}</button>)}</div>
      {loading ? <p className="state">جارٍ تحميل القائمة...</p> : visible.length ? <div className="grid">{visible.map((product) => <article className="product" key={product.id}><div className="product-image">{product.image_url || product.image_path ? <img src={product.image_url || product.image_path || ""} alt={product.name_ar} loading="lazy"/> : <span>لقمة</span>}</div><div className="product-body"><h3>{product.name_ar}</h3>{product.description_ar && <p>{product.description_ar}</p>}<strong>{Number(product.price_iqd ?? product.base_price).toLocaleString("en-US")} د.ع</strong></div></article>)}</div> : !error && <p className="state">لا توجد منتجات في هذا القسم حالياً.</p>}
    </section>
    <footer id="about">لقمة · بسماية <span>وجبات طازجة كل يوم</span></footer>
  </main>;
}
