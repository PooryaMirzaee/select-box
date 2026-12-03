"use client";

import { useEffect, useState } from "react";

import { MediaUrlField } from "@/components/admin/MediaUrlField";
import { Button } from "@/components/ui/Button";
import { adminFetch, type ShopSettingsAdmin } from "@/lib/api";
import {
  DEFAULT_FOOTER_CONFIG,
  type FooterColumnConfig,
  type FooterConfig,
  resolveFooterConfig,
} from "@/lib/layout-config";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export default function AdminFooterPage() {
  const [form, setForm] = useState<FooterConfig>(DEFAULT_FOOTER_CONFIG);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const token = () => localStorage.getItem(STORAGE_KEYS.adminToken)!;

  useEffect(() => {
    adminFetch<ShopSettingsAdmin>("/api/v1/admin/settings", token())
      .then((s) => setForm(resolveFooterConfig(s.footer_config)))
      .catch((e) => setLoadError(e instanceof Error ? e.message : "خطا در بارگذاری"));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const cleaned: FooterConfig = {
      ...form,
      columns: form.columns.map((col) => ({
        ...col,
        title: col.title.trim(),
        links: col.links
          .map((l) => ({ label: l.label.trim(), href: l.href.trim() }))
          .filter((l) => l.label && l.href),
      })),
    };
    try {
      await adminFetch("/api/v1/admin/settings", token(), {
        method: "PATCH",
        body: JSON.stringify({ footer_config: cleaned }),
      });
      setForm(cleaned);
      setMsg("فوتر ذخیره شد.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "خطا در ذخیره");
    } finally {
      setSaving(false);
    }
  }

  function updateColumn(index: number, next: FooterColumnConfig) {
    setForm((f) => ({
      ...f,
      columns: f.columns.map((c, i) => (i === index ? next : c)),
    }));
  }

  function addColumn() {
    if (form.columns.length >= 6) {
      setMsg("حداکثر ۶ ستون مجاز است");
      return;
    }
    setForm((f) => ({
      ...f,
      columns: [...f.columns, { title: "ستون جدید", links: [{ label: "", href: "" }] }],
    }));
  }

  function removeColumn(index: number) {
    setForm((f) => ({ ...f, columns: f.columns.filter((_, i) => i !== index) }));
  }

  function moveColumn(index: number, dir: -1 | 1) {
    setForm((f) => {
      const next = [...f.columns];
      const j = index + dir;
      if (j < 0 || j >= next.length) return f;
      [next[index], next[j]] = [next[j], next[index]];
      return { ...f, columns: next };
    });
  }

  function moveLink(ci: number, li: number, dir: -1 | 1) {
    const col = form.columns[ci];
    const j = li + dir;
    if (!col || j < 0 || j >= col.links.length) return;
    const links = [...col.links];
    [links[li], links[j]] = [links[j], links[li]];
    updateColumn(ci, { ...col, links });
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold">ویرایش فوتر</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        ستون‌ها، لینک‌ها، برند، شبکه‌های اجتماعی و کپی‌رایت را کامل مدیریت کنید. شبکه‌های اجتماعی از
        تنظیمات تماس فروشگاه خوانده می‌شوند.
      </p>
      {loadError ? <p className="mt-2 text-sm text-danger">{loadError}</p> : null}

      <section className="mt-6 rounded-2xl border border-dashed border-theme bg-[var(--bg-elevated)]/40 p-4">
        <p className="mb-3 text-xs font-medium text-muted">پیش‌نمایش ساختار</p>
        <div className="grid gap-4 rounded-xl border border-theme bg-card p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
          {form.show_brand ? (
            <div>
              <p className="font-medium">برند</p>
              <p className="mt-1 text-muted">{form.logo_url ? "لوگوی سفارشی" : "لوگوی متنی"}</p>
              {form.show_social ? <p className="mt-1 text-muted">+ آیکون شبکه‌ها</p> : null}
            </div>
          ) : null}
          {form.columns.map((col, i) => (
            <div key={i}>
              <p className="font-medium">{col.title || `ستون ${i + 1}`}</p>
              <ul className="mt-1 space-y-0.5 text-muted">
                {col.links.filter((l) => l.label).slice(0, 4).map((l, j) => (
                  <li key={j}>{l.label}</li>
                ))}
                {col.links.filter((l) => l.label).length > 4 ? <li>…</li> : null}
              </ul>
            </div>
          ))}
          {form.show_contact ? (
            <div>
              <p className="font-medium">تماس</p>
              <p className="mt-1 text-muted">از تنظیمات فروشگاه</p>
            </div>
          ) : null}
        </div>
      </section>

      <form onSubmit={save} className="mt-6 space-y-6">
        <section className="grid gap-3 rounded-2xl border border-theme p-5 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ["show_brand", "نمایش برند"],
              ["show_contact", "نمایش تماس"],
              ["show_enamad", "نمایش اینماد"],
              ["show_social", "آیکون شبکه‌های اجتماعی"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(form[key])}
                onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
              />
              {label}
            </label>
          ))}
        </section>

        {form.show_brand ? (
          <section className="space-y-3 rounded-2xl border border-theme p-5">
            <h2 className="text-sm font-medium">برند فوتر</h2>
            <MediaUrlField
              label="لوگوی فوتر (اختیاری — وگرنه لوگوی هدر)"
              value={form.logo_url}
              onChange={(logo_url) => setForm({ ...form, logo_url })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="text-muted">متن دکمه CTA</span>
                <input
                  className="mt-1 w-full rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2"
                  value={form.brand_cta_label}
                  onChange={(e) => setForm({ ...form, brand_cta_label: e.target.value })}
                />
              </label>
              <label className="block text-sm">
                <span className="text-muted">لینک CTA</span>
                <input
                  className="mt-1 w-full rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2 font-mono text-sm"
                  dir="ltr"
                  value={form.brand_cta_href}
                  onChange={(e) => setForm({ ...form, brand_cta_href: e.target.value })}
                />
              </label>
            </div>
          </section>
        ) : null}

        {form.columns.map((col, ci) => (
          <section key={ci} className="space-y-3 rounded-2xl border border-theme p-5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                className="min-w-0 flex-1 rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2 text-sm"
                value={col.title}
                onChange={(e) => updateColumn(ci, { ...col, title: e.target.value })}
                placeholder="عنوان ستون"
              />
              <Button type="button" size="sm" variant="outline" onClick={() => moveColumn(ci, -1)}>
                بالا
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => moveColumn(ci, 1)}>
                پایین
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => removeColumn(ci)}>
                حذف ستون
              </Button>
            </div>
            <ul className="space-y-2">
              {col.links.map((link, li) => (
                <li key={li} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    className="rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2 text-sm"
                    value={link.label}
                    placeholder="عنوان لینک"
                    onChange={(e) => {
                      const links = col.links.map((l, i) =>
                        i === li ? { ...l, label: e.target.value } : l,
                      );
                      updateColumn(ci, { ...col, links });
                    }}
                  />
                  <input
                    className="rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2 font-mono text-sm"
                    dir="ltr"
                    value={link.href}
                    placeholder="/path یا https://"
                    onChange={(e) => {
                      const links = col.links.map((l, i) =>
                        i === li ? { ...l, href: e.target.value } : l,
                      );
                      updateColumn(ci, { ...col, links });
                    }}
                  />
                  <div className="flex flex-wrap gap-1">
                    <Button type="button" size="sm" variant="outline" onClick={() => moveLink(ci, li, -1)}>
                      ↑
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => moveLink(ci, li, 1)}>
                      ↓
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateColumn(ci, { ...col, links: col.links.filter((_, i) => i !== li) })
                      }
                    >
                      حذف
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                if (col.links.length >= 12) {
                  setMsg("حداکثر ۱۲ لینک در هر ستون");
                  return;
                }
                updateColumn(ci, { ...col, links: [...col.links, { label: "", href: "" }] });
              }}
            >
              + لینک
            </Button>
          </section>
        ))}

        <Button type="button" variant="outline" onClick={addColumn}>
          + ستون جدید
        </Button>

        <label className="block text-sm">
          <span className="text-muted">متن کپی‌رایت (خالی = پیش‌فرض)</span>
          <input
            className="mt-1 w-full rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2"
            value={form.copyright}
            onChange={(e) => setForm({ ...form, copyright: e.target.value })}
          />
        </label>

        <label className="block text-sm">
          <span className="text-muted">HTML اضافی (اختیاری — فقط محتوای مورد اعتماد)</span>
          <textarea
            rows={4}
            className="mt-1 w-full rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2 font-mono text-xs"
            dir="ltr"
            value={form.extra_html}
            onChange={(e) => setForm({ ...form, extra_html: e.target.value })}
          />
          <span className="mt-1 block text-[11px] text-muted">
            اسکریپت‌های ناشناس وارد نکنید. برای اینماد از فیلد اینماد در تنظیمات استفاده کنید.
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? "در حال ذخیره…" : "ذخیره فوتر"}
          </Button>
          {msg ? <span className="text-sm text-muted">{msg}</span> : null}
        </div>
      </form>
    </div>
  );
}
