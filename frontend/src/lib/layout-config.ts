/** پیش‌فرض هدر/فوتر — هم‌تراز با backend DEFAULTS */

export type FooterLinkConfig = {
  label: string;
  href: string;
};

export type FooterColumnConfig = {
  title: string;
  links: FooterLinkConfig[];
};

export type FooterConfig = {
  columns: FooterColumnConfig[];
  show_brand: boolean;
  show_contact: boolean;
  show_enamad: boolean;
  show_social: boolean;
  logo_url: string;
  brand_cta_label: string;
  brand_cta_href: string;
  copyright: string;
  extra_html: string;
};

export type HeaderConfig = {
  show_search: boolean;
  show_category_strip: boolean;
  show_theme_toggle: boolean;
  show_mega_menu: boolean;
  announcement: string;
  announcement_href: string;
  logo_url: string;
  carousel_enabled: boolean;
  carousel_placement: "above" | "below" | string;
  carousel_autoplay: boolean;
  carousel_interval_ms: number;
  carousel_height: "sm" | "md" | "lg" | string;
  max_nav_links: number;
};

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  columns: [
    {
      title: "فروشگاه",
      links: [
        { label: "دسته‌بندی‌ها", href: "/browse" },
        { label: "همه محصولات", href: "/catalog" },
        { label: "حساب کاربری", href: "/account" },
        { label: "پیگیری سفارش", href: "/orders" },
      ],
    },
    {
      title: "خدمات",
      links: [
        { label: "سفارش عمده و پروژه‌ای", href: "/business" },
        { label: "درباره ما", href: "/about" },
        { label: "تماس", href: "/contact" },
        { label: "قوانین", href: "/terms" },
        { label: "حریم خصوصی", href: "/privacy" },
        { label: "بازگشت کالا", href: "/returns" },
      ],
    },
  ],
  show_brand: true,
  show_contact: true,
  show_enamad: true,
  show_social: true,
  logo_url: "",
  brand_cta_label: "مشاهده محصولات",
  brand_cta_href: "/catalog",
  copyright: "",
  extra_html: "",
};

export const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  show_search: true,
  show_category_strip: true,
  show_theme_toggle: true,
  show_mega_menu: true,
  announcement: "",
  announcement_href: "",
  logo_url: "",
  carousel_enabled: false,
  carousel_placement: "above",
  carousel_autoplay: true,
  carousel_interval_ms: 5000,
  carousel_height: "md",
  max_nav_links: 5,
};

export function resolveFooterConfig(raw?: Partial<FooterConfig> | null): FooterConfig {
  if (!raw || typeof raw !== "object") return DEFAULT_FOOTER_CONFIG;
  const columns =
    Array.isArray(raw.columns) && raw.columns.length > 0
      ? raw.columns
      : DEFAULT_FOOTER_CONFIG.columns;
  return {
    ...DEFAULT_FOOTER_CONFIG,
    ...raw,
    columns,
  };
}

export function resolveHeaderConfig(raw?: Partial<HeaderConfig> | null): HeaderConfig {
  if (!raw || typeof raw !== "object") return DEFAULT_HEADER_CONFIG;
  const interval = Number(raw.carousel_interval_ms);
  const maxNav = Number(raw.max_nav_links);
  return {
    ...DEFAULT_HEADER_CONFIG,
    ...raw,
    carousel_interval_ms:
      Number.isFinite(interval) && interval >= 2000
        ? Math.min(15000, interval)
        : DEFAULT_HEADER_CONFIG.carousel_interval_ms,
    max_nav_links:
      Number.isFinite(maxNav) && maxNav >= 1
        ? Math.min(12, Math.floor(maxNav))
        : DEFAULT_HEADER_CONFIG.max_nav_links,
  };
}
