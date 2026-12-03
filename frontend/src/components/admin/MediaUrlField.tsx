"use client";

import { useState } from "react";

import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { mediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";

type Props = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  hint?: string;
};

/** فیلد URL تصویر با پیش‌نمایش + انتخاب از کتابخانه */
export function MediaUrlField({
  label,
  value,
  onChange,
  placeholder = "/api/media/… یا https://…",
  disabled,
  className,
  hint,
}: Props) {
  const [open, setOpen] = useState(false);
  const preview = mediaUrl(value);

  return (
    <div className={cn("block text-sm", className)} dir="rtl">
      {label ? <span className="text-muted">{label}</span> : null}
      <div className={cn("flex gap-2", label ? "mt-1" : "")}>
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg border border-theme object-cover bg-[var(--bg-elevated)]"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-theme text-[10px] text-muted">
            تصویر
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-1.5">
          <input
            type="text"
            dir="ltr"
            disabled={disabled}
            className="w-full rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2 font-mono text-xs"
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={disabled}
              className="rounded-lg border border-theme px-2.5 py-1 text-xs transition hover:bg-[var(--bg-elevated)] disabled:opacity-50"
              onClick={() => setOpen(true)}
            >
              کتابخانه تصاویر
            </button>
            {value ? (
              <button
                type="button"
                disabled={disabled}
                className="rounded-lg border border-theme px-2.5 py-1 text-xs text-muted transition hover:bg-[var(--bg-elevated)] disabled:opacity-50"
                onClick={() => onChange("")}
              >
                پاک کردن
              </button>
            ) : null}
          </div>
        </div>
      </div>
      {hint ? <p className="mt-1 text-[11px] text-muted">{hint}</p> : null}
      <MediaPickerModal open={open} onClose={() => setOpen(false)} onSelect={(url) => onChange(url)} />
    </div>
  );
}
