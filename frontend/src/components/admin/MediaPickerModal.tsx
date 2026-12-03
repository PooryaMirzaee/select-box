"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Loader2, Search, Upload, X } from "@/components/icons";
import { mediaUrl } from "@/lib/media";
import {
  listMediaAssets,
  uploadMediaAsset,
  type MediaAsset,
} from "@/lib/media-library";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string, asset?: MediaAsset) => void;
  title?: string;
};

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  title = "انتخاب از کتابخانه تصاویر",
}: Props) {
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const token = () => localStorage.getItem(STORAGE_KEYS.adminToken) || "";

  const load = useCallback(async (query?: string) => {
    setLoading(true);
    setError(null);
    try {
      const rows = await listMediaAssets(token(), { q: query, limit: 80 });
      setItems(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : "بارگذاری ناموفق");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void load();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, load, onClose]);

  async function uploadFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setUploading(true);
    setError(null);
    try {
      let last: MediaAsset | null = null;
      for (const file of list) {
        last = await uploadMediaAsset(token(), file);
      }
      await load(q.trim() || undefined);
      if (last && list.length === 1) {
        onSelect(last.url, last);
        onClose();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "آپلود ناموفق");
    } finally {
      setUploading(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-4xl flex-col rounded-t-2xl border border-theme bg-[var(--card)] shadow-xl sm:rounded-2xl"
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-theme px-4 py-3">
          <h2 className="text-sm font-semibold sm:text-base">{title}</h2>
          <button
            type="button"
            className="rounded-lg p-2 text-muted transition hover:bg-[var(--bg)] hover:text-[var(--fg)]"
            onClick={onClose}
            aria-label="بستن"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-end gap-2 border-b border-theme px-4 py-3">
          <label className="min-w-[12rem] flex-1 text-sm">
            <span className="text-muted">جستجو</span>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void load(q.trim() || undefined);
                  }
                }}
                className="w-full rounded-xl border border-theme bg-[var(--input-bg)] py-2 pe-3 ps-9 text-sm"
                placeholder="نام فایل یا alt"
              />
            </div>
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void load(q.trim() || undefined)}
          >
            جستجو
          </Button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-theme px-4 py-2 text-sm transition hover:bg-[var(--bg-elevated)]">
            <Upload className="h-4 w-4" />
            {uploading ? "آپلود…" : "آپلود جدید"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                if (e.target.files) void uploadFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        {error ? <p className="px-4 pt-3 text-sm text-danger">{error}</p> : null}

        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto p-4 transition",
            dragOver && "bg-[color-mix(in_srgb,var(--accent)_8%,transparent)]",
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
            <div className="flex min-h-[240px] items-center justify-center text-muted">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-theme px-4 py-16 text-center text-sm text-muted">
              {q.trim()
                ? "نتیجه‌ای نیست"
                : "کتابخانه خالی است — فایل را بکشید اینجا یا آپلود کنید"}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="group overflow-hidden rounded-xl border border-theme text-start transition hover:border-[var(--accent)] hover:shadow-[var(--shadow-soft)]"
                  onClick={() => {
                    onSelect(item.url, item);
                    onClose();
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mediaUrl(item.url)}
                    alt={item.alt_text || item.filename}
                    className="aspect-square w-full object-cover bg-[var(--bg-elevated)]"
                  />
                  <span className="block truncate px-2 py-1.5 text-[11px] text-muted group-hover:text-[var(--fg)]">
                    {item.filename}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
