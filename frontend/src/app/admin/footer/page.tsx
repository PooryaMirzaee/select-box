"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { adminFetch, type ShopSettingsAdmin } from "@/lib/api";
import {
  DEFAULT_FOOTER_CONFIG,
  type FooterColumnConfig,
  type FooterConfig,
  resolveFooterConfig,
} from "@/lib/layout-config";

export default function AdminFooterPage() {
  const [form, setForm] = useState<FooterConfig>(DEFAULT_FOOTER_CONFIG);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const token = () => localStorage.getItem("selectbox_admin_token")!;

  useEffect(() => {
    adminFetch<ShopSettingsAdmin>("/api/v1/admin/settings", token())
      .then((s) => setForm(resolveFooterConfig(s.footer_config)))
      .catch(() => {});
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await adminFetch("/api/v1/admin/settings", token(), {
        method: "PATCH",
        body: JSON.stringify({ footer_config: form }),
      });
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

  return (
    <div>
      <h1 className="text-2xl font-semibold">ویرایش فوتر</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        ستون‌های لینک، کپی‌رایت و نمایش برند/تماس/اینماد را از اینجا مدیریت کنید.
      </p>

      <form onSubmit={save} className="mt-6 max-w-3xl space-y-6">
        <section className="grid gap-3 rounded-2xl border border-theme p-5 sm:grid-cols-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.show_brand}
              onChange={(e) => setForm({ ...form, show_brand: e.target.checked })}
            />
            نمایش برند
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.show_contact}
              onChange={(e) => setForm({ ...form, show_contact: e.target.checked })}
            />
            نمایش تماس
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.show_enamad}
              onChange={(e) => setForm({ ...form, show_enamad: e.target.checked })}
            />
            نمایش اینماد
          </label>
        </section>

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
                </li>
              ))}
            </ul>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                updateColumn(ci, { ...col, links: [...col.links, { label: "", href: "" }] })
              }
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
          <span className="text-muted">HTML اضافی (اختیاری)</span>
          <textarea
            rows={4}
            className="mt-1 w-full rounded-xl border border-theme bg-[var(--input-bg)] px-3 py-2 font-mono text-xs"
            dir="ltr"
            value={form.extra_html}
            onChange={(e) => setForm({ ...form, extra_html: e.target.value })}
          />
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
