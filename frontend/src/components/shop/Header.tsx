"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, ShoppingBag, User } from "@/components/icons";
import { useCallback, useEffect, useState } from "react";

import { LoginModal } from "@/components/auth/LoginModal";
import { SelectBoxLogo } from "@/components/brand/SelectBoxLogo";
import {
  CategoryMegaMenuDesktop,
  CategoryMegaMenuMobile,
} from "@/components/shop/CategoryMegaMenu";
import { CategoryIconStrip } from "@/components/shop/CategoryIconStrip";
import { ContactMobileSection } from "@/components/shop/ShopContact";
import { SearchBar } from "@/components/shop/SearchBar";
import { useCart } from "@/components/shop/CartProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { CategoryNavNode } from "@/lib/category-nav";
import type { HeaderNavLink } from "@/lib/header-nav";
import type { ShopContactInfo } from "@/lib/contact-info";
import {
  DEFAULT_HEADER_CONFIG,
  type HeaderConfig,
  resolveHeaderConfig,
} from "@/lib/layout-config";
import { mediaUrl } from "@/lib/media";
import { fetchMe, type AuthUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

type Props = {
  categoryNav?: CategoryNavNode[];
  headerNav?: HeaderNavLink[];
  contact?: Partial<ShopContactInfo> | null;
  headerConfig?: Partial<HeaderConfig> | null;
};

function NavLinkItem({
  link,
  className,
  onNavigate,
}: {
  link: HeaderNavLink;
  className: string;
  onNavigate?: () => void;
}) {
  const external = link.open_in_new_tab || /^https?:\/\//i.test(link.href);
  if (external) {
    return (
      <a
        href={link.href}
        className={className}
        target={link.open_in_new_tab ? "_blank" : undefined}
        rel={link.open_in_new_tab ? "noreferrer" : undefined}
        onClick={onNavigate}
      >
        {link.label_fa}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className} onClick={onNavigate}>
      {link.label_fa}
    </Link>
  );
}

function BrandMark({
  logoUrl,
  className,
  size,
}: {
  logoUrl?: string;
  className?: string;
  size: "sm" | "md";
}) {
  const src = mediaUrl(logoUrl);
  if (src) {
    const h = size === "sm" ? 28 : 36;
    return (
      <Link
        href="/"
        className={cn("inline-flex shrink-0 items-center", className)}
        aria-label="خانه"
      >
        <Image
          src={src}
          alt="لوگو"
          width={size === "sm" ? 120 : 150}
          height={h}
          className="h-7 w-auto object-contain sm:h-9"
          priority
          unoptimized={src.startsWith("http")}
        />
      </Link>
    );
  }
  return <SelectBoxLogo size={size} className={className} priority />;
}

export function Header({
  categoryNav = [],
  headerNav = [],
  contact,
  headerConfig,
}: Props) {
  const cfg = resolveHeaderConfig(headerConfig ?? DEFAULT_HEADER_CONFIG);
  const { itemCount, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [me, setMe] = useState<AuthUser | null>(null);

  const refreshUser = useCallback(async () => {
    setMe(await fetchMe());
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const accountLabel = me?.full_name?.trim() || (me ? "حساب من" : "ورود");
  const closeMobileMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-theme bg-header shadow-[0_1px_4px_rgba(0,0,0,0.04)] backdrop-blur-md">
        <div className="shop-container flex items-center gap-3 py-2.5 sm:gap-4 sm:py-3">
          <button
            type="button"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-muted md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="منو"
            aria-expanded={menuOpen}
          >
            <Menu className="h-5 w-5" />
          </button>

          <BrandMark logoUrl={cfg.logo_url} size="sm" className="sm:hidden" />
          <BrandMark logoUrl={cfg.logo_url} size="md" className="hidden shrink-0 sm:inline-flex" />

          {cfg.show_search ? <SearchBar className="hidden min-w-0 flex-1 md:block" /> : (
            <div className="hidden min-w-0 flex-1 md:block" />
          )}

          <div className="ms-auto flex items-center gap-0.5 sm:gap-1">
            <nav className="hidden items-center gap-1 text-sm lg:flex">
              {cfg.show_mega_menu ? <CategoryMegaMenuDesktop categories={categoryNav} /> : null}
              {headerNav.slice(0, cfg.max_nav_links).map((link) => (
                <NavLinkItem
                  key={link.id}
                  link={link}
                  className="rounded-lg px-2.5 py-2 text-muted transition hover:bg-[var(--bg)] hover:text-[var(--fg)]"
                />
              ))}
            </nav>
            {cfg.show_theme_toggle ? <ThemeToggle /> : null}
            {me ? (
              <Link
                href="/account"
                className="hidden min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 text-sm text-muted transition hover:bg-[var(--bg)] hover:text-[var(--fg)] md:inline-flex"
              >
                <User className="h-4 w-4" />
                <span className="max-w-[7rem] truncate">{accountLabel}</span>
              </Link>
            ) : (
              <button
                type="button"
                className="hidden min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 text-sm text-muted transition hover:bg-[var(--bg)] hover:text-[var(--fg)] md:inline-flex"
                onClick={() => setLoginOpen(true)}
              >
                <User className="h-4 w-4" />
                ورود
              </button>
            )}
            <Link
              href="/account"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-muted transition hover:bg-[var(--bg)] hover:text-[var(--fg)] md:hidden"
              aria-label="حساب"
            >
              <User className="h-5 w-5" />
            </Link>
            <button
              type="button"
              onClick={openCart}
              className={cn(
                "relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-muted transition hover:bg-[var(--bg)] hover:text-[var(--fg)]",
                itemCount > 0 && "text-[var(--fg)]",
              )}
              aria-label="سبد خرید"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 ? (
                <span className="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[9px] font-bold text-[var(--accent-fg)]">
                  {itemCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {cfg.show_search ? (
          <div className="shop-container pb-2.5 md:hidden">
            <SearchBar />
          </div>
        ) : null}

        {cfg.show_category_strip ? <CategoryIconStrip categories={categoryNav} /> : null}

        {menuOpen ? (
          <div className="max-h-[min(70vh,520px)] overflow-y-auto border-t border-theme px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {cfg.show_mega_menu ? (
                <CategoryMegaMenuMobile categories={categoryNav} onNavigate={closeMobileMenu} />
              ) : null}
              {headerNav.map((link) => (
                <NavLinkItem
                  key={link.id}
                  link={link}
                  className="min-h-[44px] rounded-lg px-3 py-3 text-sm"
                  onNavigate={closeMobileMenu}
                />
              ))}
              {me ? (
                <Link
                  href="/account"
                  className="min-h-[44px] rounded-lg px-3 py-3 text-sm"
                  onClick={closeMobileMenu}
                >
                  حساب من
                </Link>
              ) : (
                <button
                  type="button"
                  className="min-h-[44px] rounded-lg px-3 py-3 text-start text-sm"
                  onClick={() => {
                    closeMobileMenu();
                    setLoginOpen(true);
                  }}
                >
                  ورود
                </button>
              )}
              <ContactMobileSection contact={contact} onNavigate={closeMobileMenu} />
            </div>
          </div>
        ) : null}
      </header>

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={() => void refreshUser()}
      />
    </>
  );
}
