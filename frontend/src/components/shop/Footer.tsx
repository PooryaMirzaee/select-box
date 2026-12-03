import Link from "next/link";

import { SelectBoxLogo } from "@/components/brand/SelectBoxLogo";
import { ContactFooterSection } from "@/components/shop/ShopContact";
import type { ShopSettings } from "@/lib/api";
import { BRAND_NAME } from "@/lib/brand";
import { pickContactInfo } from "@/lib/contact";
import { resolveFooterConfig } from "@/lib/layout-config";

type Props = {
  settings?: ShopSettings | null;
};

export function Footer({ settings }: Props) {
  const shopName = settings?.shop_name ?? BRAND_NAME;
  const description =
    settings?.shop_description?.trim() ||
    "فروشگاه آنلاین لوازم خانگی، سبک زندگی و وسایل روزمره — گارانتی اصلی، قیمت رقابتی و ارسال سریع.";
  const contact = pickContactInfo(settings);
  const footer = resolveFooterConfig(settings?.footer_config);
  const copyright =
    footer.copyright?.trim() ||
    `© ${new Date().getFullYear()} ${shopName} — تمامی حقوق محفوظ است.`;

  const colCount = Math.max(
    1,
    (footer.show_brand ? 1 : 0) +
      footer.columns.length +
      (footer.show_contact ? 1 : 0),
  );
  const gridCls =
    colCount <= 2
      ? "md:grid-cols-2"
      : colCount === 3
        ? "md:grid-cols-2 lg:grid-cols-3"
        : "md:grid-cols-2 lg:grid-cols-4";

  return (
    <footer className="relative mt-20 border-t border-theme">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/30 to-transparent"
        aria-hidden
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className={`card-theme grid gap-10 p-8 ${gridCls}`}>
          {footer.show_brand ? (
            <div className="lg:col-span-1">
              <SelectBoxLogo href="/" size="md" />
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
              <Link
                href="/catalog"
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-medium text-[var(--accent-fg)] transition hover:opacity-90"
              >
                مشاهده محصولات
              </Link>
            </div>
          ) : null}

          {footer.columns.map((col, i) => (
            <div key={`${col.title}-${i}`} className="text-sm">
              {col.title ? <p className="mb-3 font-medium">{col.title}</p> : null}
              <ul className="space-y-2.5 text-muted">
                {(col.links || []).map((link, j) => {
                  if (!link.label?.trim() || !link.href?.trim()) return null;
                  const external = /^https?:\/\//i.test(link.href);
                  return (
                    <li key={`${link.href}-${j}`}>
                      {external ? (
                        <a
                          href={link.href}
                          className="transition hover:text-[var(--fg)]"
                          target="_blank"
                          rel="noreferrer"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className="transition hover:text-[var(--fg)]">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {footer.show_contact ? (
            <ContactFooterSection contact={contact} className="md:col-span-1" />
          ) : null}
        </div>

        <p className="mt-8 text-center text-xs text-muted">{copyright}</p>
        {footer.show_enamad && settings?.enamad_html ? (
          <div
            className="mt-4 flex justify-center"
            dangerouslySetInnerHTML={{ __html: settings.enamad_html }}
          />
        ) : null}
        {footer.extra_html?.trim() ? (
          <div
            className="mt-4 text-sm"
            dangerouslySetInnerHTML={{ __html: footer.extra_html }}
          />
        ) : null}
      </div>
    </footer>
  );
}
