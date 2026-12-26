"use client";

import { useState } from "react";

export function TrackingConsent() {
  const [visible, setVisible] = useState(false);
  if (!visible) return <button aria-label="تنظیم حریم خصوصی" className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+4.25rem)] left-3 z-[120] rounded-full border border-border bg-white px-3 py-2 text-[10px] font-bold text-text-muted shadow-sm sm:bottom-3" onClick={() => setVisible(true)} type="button">حریم خصوصی</button>;
  return <div className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+4.25rem)] left-3 z-[120] max-w-xs rounded-2xl border border-border bg-white p-4 text-xs leading-6 text-text shadow-lg sm:bottom-3"><p>برای بهبود تجربه، می‌توانیم از کوکی‌های تحلیلی استفاده کنیم.</p><div className="mt-3 flex gap-2"><button className="btn-primary min-h-9 px-3 text-xs" onClick={() => { document.cookie = "oilbar_consent_analytics=1; Max-Age=31536000; Path=/; SameSite=Lax"; setVisible(false); window.location.reload(); }} type="button">پذیرش</button><button className="btn-secondary min-h-9 px-3 text-xs" onClick={() => setVisible(false)} type="button">فعلاً نه</button></div></div>;
}
