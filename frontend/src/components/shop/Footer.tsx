import Image from "next/image";
import Link from "next/link";

import { SelectBoxLogo } from "@/components/brand/SelectBoxLogo";
import { ContactFooterSection } from "@/components/shop/ShopContact";
import {
  Instagram,
  Telegram,
  Whatsapp,
} from "@/components/icons";
import type { ShopSettings } from "@/lib/api";
import { BRAND_NAME } from "@/lib/brand";
import {
  instagramHref,
  pickContactInfo,
  telegramHref,
  whatsappHref,
} from "@/lib/contact";
import { resolveFooterConfig } from "@/lib/layout-config";
import { mediaUrl } from "@/lib/media";

type Props = {
  settings?: ShopSettings | null;
};

function FooterBrandLogo({ logoUrl, shopName }: { logoUrl?: string; shopName: string }) {
  const src = mediaUrl(logoUrl);
  if (src) {
    return (
      <Link href="/" className="inline-flex items-center" aria-label={shopName}>
        <Image
          src={src}
          alt={shopName}
          width={160}
          height={48}
          className="h-10 w-auto object-contain"
          unoptimized={src.startsWith("http")}
        />
      </Link>
    );
  }
  return <SelectBoxLogo href="/" size="md" />;
}

function FooterSocial({ settings }: { settings?: ShopSettings | null }) {
  const contact = pickContactInfo(settings);
  const items: { href: string; label: string; Icon: typeof Instagram }[] = [];
  const ig = instagramHref(contact.contact_instagram);
  const tg = telegramHref(contact.contact_telegram);
  const wa = whatsappHref(contact.contact_whatsapp);
  if (ig) items.push({ href: ig, label: "اینستاگرام", Icon: Instagram });
  if (tg) items.push({ href: tg, label: "تلگرام", Icon: Telegram });
  if (wa) items.push({ href: wa, label: "واتساپ", Icon: Whatsapp });
  if (!items.length) return null;
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {items.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-theme text-muted transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}

export function Footer({ settings }: Props) {
  const shopName = settings?.shop_name ?? BRAND_NAME;
  const description =
    settings?.shop_description?.trim() ||
    "فروشگاه آنلاین لوازم خانگی، سبک زندگی و وسایل روزمره — گارانتی اصلی، قیمت رقابتی و ارسال سریع.";
  const contact = pickContactInfo(settings);
  const footer = resolveFooterConfig(settings?.footer_config);
  const headerLogo = settings?.header_config?.logo_url;
  const logoUrl = footer.logo_url?.trim() || headerLogo?.trim() || "";
  const copyright =
    footer.copyright?.trim() ||
    `© ${new Date().getFullYear()} ${shopName} — تمامی حقوق محفوظ است.`;
  const ctaLabel = footer.brand_cta_label?.trim() || "مشاهده محصولات";
  const ctaHref = footer.brand_cta_href?.trim() || "/catalog";

  const colCount = Math.max(
    1,
    (footer.show_brand ? 1 : 0) + footer.columns.length + (footer.show_contact ? 1 : 0),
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
              <FooterBrandLogo logoUrl={logoUrl} shopName={shopName} />
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
              {ctaLabel && ctaHref ? (
                <Link
                  href={ctaHref}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-medium text-[var(--accent-fg)] transition hover:opacity-90"
                >
                  {ctaLabel}
                </Link>
              ) : null}
              {footer.show_social ? <FooterSocial settings={settings} /> : null}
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
            className="prose-sm mt-4 max-w-none text-sm text-muted"
            dangerouslySetInnerHTML={{ __html: footer.extra_html }}
          />
        ) : null}
      </div>
    </footer>
  );
}
