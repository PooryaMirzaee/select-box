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
  copyright: string;
  extra_html: string;
};

export type HeaderConfig = {
  show_search: boolean;
  show_category_strip: boolean;
  show_theme_toggle: boolean;
  announcement: string;
  announcement_href: string;
  logo_url: string;
  carousel_enabled: boolean;
  carousel_placement: "above" | "below" | string;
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
  copyright: "",
  extra_html: "",
};

export const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  show_search: true,
  show_category_strip: true,
  show_theme_toggle: true,
  announcement: "",
  announcement_href: "",
  logo_url: "",
  carousel_enabled: false,
  carousel_placement: "above",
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
  return {
    ...DEFAULT_HEADER_CONFIG,
    ...raw,
  };
}
