"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Copy, Loader2, Search, Trash2, Upload } from "@/components/icons";
import { mediaUrl } from "@/lib/media";
import {
  deleteMediaAsset,
  listMediaAssets,
  updateMediaAlt,
  uploadMediaAsset,
  type MediaAsset,
} from "@/lib/media-library";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 48;

function formatBytes(n: number | null | undefined) {
  if (n == null || n <= 0) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [altDraft, setAltDraft] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const token = () => localStorage.getItem(STORAGE_KEYS.adminToken) || "";

  const load = useCallback(async (query?: string, offset = 0, append = false) => {
    const rows = await listMediaAssets(token(), {
      q: query,
      limit: PAGE_SIZE,
      offset,
    });
    setItems((prev) => (append ? [...prev, ...rows] : rows));
    setHasMore(rows.length >= PAGE_SIZE);
  }, []);

  useEffect(() => {
    load()
      .catch(() => setMsg("خطا در بارگذاری"))
      .finally(() => setLoading(false));
  }, [load]);

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setSearch(q.trim());
    try {
      await load(q.trim() || undefined, 0, false);
    } catch {
      setMsg("خطا در جستجو");
    } finally {
      setLoading(false);
    }
  }

  async function uploadFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setUploading(true);
    setMsg(null);
    try {
      for (const file of list) {
        await uploadMediaAsset(token(), file, altDraft.trim() || undefined);
      }
      setAltDraft("");
      await load(search || undefined, 0, false);
      setMsg(`${list.length} تصویر آپلود شد`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "خطا در آپلود");
    } finally {
      setUploading(false);
    }
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    await uploadFiles(files);
    e.target.value = "";
  }

  async function onDelete(id: number) {
    if (!confirm("حذف این تصویر از کتابخانه؟ اگر جای دیگری استفاده شده باشد لینک می‌شکند.")) return;
    setMsg(null);
    try {
      await deleteMediaAsset(token(), id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setMsg("حذف شد");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "خطا در حذف");
    }
  }

  async function onSaveAlt(item: MediaAsset, value: string) {
    setMsg(null);
    try {
      const updated = await updateMediaAlt(token(), item.id, value.trim() || null);
      setItems((prev) => prev.map((row) => (row.id === item.id ? updated : row)));
      setMsg("متن جایگزین ذخیره شد");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "خطا در ذخیره");
    }
  }

  async function copyUrl(item: MediaAsset) {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1500);
    } catch {
      setMsg("کپی لینک ناموفق بود");
    }
  }

  async function loadMore() {
    setLoadingMore(true);
    try {
      await load(search || undefined, items.length, true);
    } catch {
      setMsg("خطا در بارگذاری بیشتر");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">کتابخانه تصاویر</h1>
          <p className="mt-1 text-sm text-muted">
            آپلود و مدیریت تصاویر مشترک — در صفحه‌ساز، هدر، فوتر و بنرها از «کتابخانه تصاویر» انتخاب کنید
          </p>
        </div>
        {msg ? <span className="text-sm text-muted">{msg}</span> : null}
      </div>

      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-theme p-4 sm:flex-row sm:items-end sm:justify-between">
        <form onSubmit={onSearch} className="flex min-w-0 flex-1 flex-wrap items-end gap-2">
          <label className="min-w-[12rem] flex-1 text-sm">
            <span className="text-muted">جستجو در نام یا متن جایگزین</span>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full rounded-xl border border-theme bg-[var(--input-bg)] py-2 pe-3 ps-9 text-sm"
                placeholder="مثلاً banner یا لوگو"
              />
            </div>
          </label>
          <Button type="submit" variant="outline" size="sm">
            جستجو
          </Button>
        </form>

        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-[10rem] text-sm">
            <span className="text-muted">متن جایگزین (اختیاری)</span>
            <input
              value={altDraft}
              onChange={(e) => setAltDraft(e.target.value)}
              className="mt-1 w-full rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2 text-sm"
              placeholder="alt"
            />
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-theme px-4 py-2 text-sm transition hover:bg-[var(--bg-elevated)]">
            <Upload className="h-4 w-4" />
            {uploading ? "در حال آپلود…" : "آپلود تصویر"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(e) => void onUpload(e)}
            />
          </label>
        </div>
      </div>

      <div
        className={cn(
          "rounded-2xl border border-dashed border-theme p-1 transition",
          dragOver && "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)]",
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files?.length) void uploadFiles(e.dataTransfer.files);
        }}
      >
        {loading ? (
          <div className="flex min-h-[30vh] items-center justify-center text-muted">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <p className="rounded-2xl px-4 py-16 text-center text-sm text-muted">
            {search
              ? "نتیجه‌ای یافت نشد"
              : "هنوز تصویری نیست — فایل را اینجا رها کنید یا آپلود کنید"}
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((item) => (
                <article key={item.id} className="flex flex-col rounded-2xl border border-theme p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mediaUrl(item.url)}
                    alt={item.alt_text || item.filename}
                    className="aspect-square w-full rounded-xl object-cover bg-[var(--bg-elevated)]"
                  />
                  <div className="mt-2 space-y-2 px-1 pb-1">
                    <p className="truncate text-xs font-medium" title={item.filename}>
                      {item.filename}
                    </p>
                    <p className="text-[10px] text-muted">{formatBytes(item.byte_size)}</p>
                    <input
                      defaultValue={item.alt_text ?? ""}
                      key={`${item.id}-${item.alt_text ?? ""}`}
                      className="w-full rounded-lg border border-theme bg-[var(--input-bg)] px-2 py-1.5 text-xs"
                      placeholder="متن جایگزین"
                      onBlur={(e) => {
                        const next = e.target.value.trim();
                        const prev = (item.alt_text ?? "").trim();
                        if (next !== prev) void onSaveAlt(item, next);
                      }}
                    />
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-theme px-2 py-1.5 text-[11px] hover:bg-[var(--bg-elevated)]"
                        onClick={() => void copyUrl(item)}
                      >
                        <Copy className="h-3 w-3" />
                        {copiedId === item.id ? "کپی شد" : "کپی URL"}
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-theme px-2 py-1.5 text-[11px] text-red-400 hover:bg-red-500/10"
                        onClick={() => void onDelete(item.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                        حذف
                      </button>
                    </div>
                    <p className="truncate text-left text-[10px] text-muted" dir="ltr" title={item.url}>
                      {item.url}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            {hasMore ? (
              <div className="flex justify-center p-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={loadingMore}
                  onClick={() => void loadMore()}
                >
                  {loadingMore ? "…" : "بارگذاری بیشتر"}
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
