"use client";

import { useRef, useState } from "react";

export function RichArticleEditor({ name, defaultValue, disabled, error }: { name: string; defaultValue: string; disabled?: boolean; error?: string[] }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(defaultValue);
  const wrap = (prefix: string, suffix = prefix) => {
    const el = ref.current; if (!el) return;
    const start = el.selectionStart; const end = el.selectionEnd; const selected = value.slice(start, end);
    const next = `${value.slice(0, start)}${prefix}${selected || "متن"}${suffix}${value.slice(end)}`;
    setValue(next); requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start + prefix.length, start + prefix.length + (selected || "متن").length); });
  };
  const insert = (text: string) => { const el = ref.current; if (!el) return; const start = el.selectionStart; setValue(`${value.slice(0, start)}${text}${value.slice(el.selectionEnd)}`); requestAnimationFrame(() => el.focus()); };
  return <div className="rounded-2xl border border-[#E5E7EB] bg-white p-2"><div className="flex flex-wrap gap-1 border-b border-[#E5E7EB] pb-2"><button type="button" className="admin-chip" onClick={() => wrap("**")}>پررنگ</button><button type="button" className="admin-chip" onClick={() => wrap("_")}>ایتالیک</button><button type="button" className="admin-chip" onClick={() => insert("\n## تیتر جدید\n")}>H2</button><button type="button" className="admin-chip" onClick={() => insert("\n### تیتر جدید\n")}>H3</button><button type="button" className="admin-chip" onClick={() => insert("\n- مورد فهرست\n")}>فهرست</button><button type="button" className="admin-chip" onClick={() => insert("\n> نقل‌قول\n")}>نقل‌قول</button><button type="button" className="admin-chip" onClick={() => insert("\n[product-card:slug]\n")}>کارت محصول</button><button type="button" className="admin-chip" onClick={() => insert("\n[category-card:slug]\n")}>کارت دسته</button></div><textarea ref={ref} name={name} value={value} onChange={(event) => setValue(event.target.value)} disabled={disabled} rows={16} className="mt-2 min-h-[300px] w-full resize-y border-0 bg-transparent p-3 text-sm leading-8 outline-none" placeholder="متن مقاله را بنویسید؛ تیترهای Markdown، لینک، جدول و کارت محصول را از نوار بالا درج کنید." />{error?.map((item) => <p key={item} className="px-3 pb-2 text-[11px] text-red-600">{item}</p>)}</div>;
}
