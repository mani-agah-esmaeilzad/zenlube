"use client";

import { useState } from "react";

export function MediaUploadForm() {
  const [files, setFiles] = useState<FileList | null>(null);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!files?.length) return;
    setBusy(true);
    setProgress(0);
    setMessage("");
    let completed = 0;
    for (const file of Array.from(files)) {
      const body = new FormData();
      body.append("file", file);
      body.append("quality", "82");
      const response = await fetch("/api/media/upload", { method: "POST", body });
      if (!response.ok) {
        const data = await response.json().catch(() => null) as { message?: string } | null;
        setMessage(data?.message || `آپلود «${file.name}» ناموفق بود.`);
        setBusy(false);
        return;
      }
      completed += 1;
      setProgress(Math.round((completed / files.length) * 100));
    }
    setMessage(`${completed.toLocaleString("fa-IR")} فایل با موفقیت بهینه و ذخیره شد.`);
    setBusy(false);
    setFiles(null);
  }

  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface p-4">
      <div className="flex flex-wrap items-center gap-3">
        <input className="text-xs" type="file" multiple accept="image/*,video/*,audio/*" onChange={(event) => setFiles(event.target.files)} />
        <button className="btn-primary" disabled={busy || !files?.length} type="button" onClick={upload}>{busy ? `در حال آپلود ${progress.toLocaleString("fa-IR")}٪` : "آپلود گروهی"}</button>
      </div>
      {busy ? <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} /></div> : null}
      {message ? <p className="mt-3 text-xs font-bold text-text-muted" role="status">{message}</p> : null}
    </div>
  );
}
