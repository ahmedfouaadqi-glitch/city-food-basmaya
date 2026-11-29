import { useEffect, useState } from "react";

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-luqma-src="${src}"]`);
    if (existing?.dataset.loaded === "true") return resolve();
    const script = existing ?? document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.luqmaSrc = src;
    script.onload = () => { script.dataset.loaded = "true"; resolve(); };
    script.onerror = () => reject(new Error(`تعذر تحميل ملف التطبيق: ${src}`));
    if (!existing) document.body.appendChild(script);
  });
}

export default function App() {
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/legacy/luqma.css";
    stylesheet.dataset.luqmaStyle = "true";
    document.head.appendChild(stylesheet);

    const start = async () => {
      try {
        await loadScript("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js");
        await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
        await loadScript("/legacy/luqma.js");
        if (!cancelled) setReady(true);
      } catch (reason) {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "تعذر تشغيل التطبيق");
      }
    };
    void start();
    return () => { cancelled = true; stylesheet.remove(); };
  }, []);

  return <>
    <div id="app" aria-live="polite">
      {!ready && !error && <div className="boot-screen" role="status">جارٍ تشغيل مطعمكم...</div>}
      {error && <div className="boot-error" role="alert"><h1>تعذر تشغيل مطعمكم</h1><p>{error}</p><button onClick={() => location.reload()}>إعادة المحاولة</button></div>}
    </div>
  </>;
}
