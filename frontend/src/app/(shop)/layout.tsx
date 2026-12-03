import { Footer } from "@/components/shop/Footer";
import { Header } from "@/components/shop/Header";
import { HeaderAnnouncement } from "@/components/shop/HeaderAnnouncement";
import { HeaderCarousel } from "@/components/shop/HeaderCarousel";
import { MobileNav } from "@/components/shop/MobileNav";
import { ContactTopBar } from "@/components/shop/ShopContact";
import { ShopShell } from "@/components/shop/ShopShell";
import { OnlineStoreJsonLd } from "@/components/seo/WebSiteJsonLd";
import {
  fetchCategoryNav,
  fetchHeaderNav,
  fetchHomeBanners,
  fetchShopSettings,
  fetchThemeAppearance,
} from "@/lib/api";
import { BRAND_NAME } from "@/lib/brand";
import { pickContactInfo } from "@/lib/contact";
import { resolveHeaderConfig } from "@/lib/layout-config";
import { absoluteUrl, getSiteUrl, socialSameAs } from "@/lib/seo";
import { ThemeAppearanceStyle } from "@/puck/ThemeAppearanceStyle";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [settings, categoryNav, headerNav, appearance, heroBanners] = await Promise.all([
    fetchShopSettings().catch(() => null),
    fetchCategoryNav().catch(() => []),
    fetchHeaderNav().catch(() => []),
    fetchThemeAppearance().catch(() => null),
    fetchHomeBanners("hero").catch(() => []),
  ]);
  const siteUrl = getSiteUrl(settings);
  const shopName = settings?.shop_name ?? BRAND_NAME;
  const contact = pickContactInfo(settings);
  const headerCfg = resolveHeaderConfig(settings?.header_config);
  const showCarousel = headerCfg.carousel_enabled && heroBanners.length > 0;
  const carouselAbove = headerCfg.carousel_placement !== "below";
  const logoPath = headerCfg.logo_url || "/brand/selectbox-logo.png";

  return (
    <ShopShell>
      <ThemeAppearanceStyle appearance={appearance} />
      <OnlineStoreJsonLd
        siteUrl={siteUrl}
        name={shopName}
        description={settings?.shop_description ?? settings?.default_meta_description}
        logoUrl={absoluteUrl(siteUrl, logoPath)}
        sameAs={socialSameAs(settings)}
        contact={{
          phone: contact.contact_phone || undefined,
          email: contact.contact_email || undefined,
          address: contact.contact_address || undefined,
        }}
      />
      <ContactTopBar contact={settings} />
      <HeaderAnnouncement text={headerCfg.announcement} href={headerCfg.announcement_href} />
      {showCarousel && carouselAbove ? (
        <HeaderCarousel
          banners={heroBanners}
          autoplay={headerCfg.carousel_autoplay}
          intervalMs={headerCfg.carousel_interval_ms}
          height={headerCfg.carousel_height}
        />
      ) : null}
      <Header
        categoryNav={categoryNav}
        headerNav={headerNav}
        contact={settings}
        headerConfig={headerCfg}
      />
      {showCarousel && !carouselAbove ? (
        <HeaderCarousel
          banners={heroBanners}
          autoplay={headerCfg.carousel_autoplay}
          intervalMs={headerCfg.carousel_interval_ms}
          height={headerCfg.carousel_height}
        />
      ) : null}
      <main id="main-content" className="pb-mobile-nav min-h-[calc(100vh-4rem)]">
        {children}
      </main>
      <Footer settings={settings} />
      <MobileNav />
    </ShopShell>
  );
}
