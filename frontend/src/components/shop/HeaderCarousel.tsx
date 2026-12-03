"use client";

import { HomeBannerCarousel } from "@/components/shop/HomeBannerCarousel";
import type { HomeBanner } from "@/lib/home-banners";

type Props = {
  banners: HomeBanner[];
};

/** کاروسل بنر در ناحیه هدر سایت */
export function HeaderCarousel({ banners }: Props) {
  if (!banners.length) return null;
  return (
    <div className="border-b border-theme bg-[var(--bg)]">
      <div className="shop-container py-2 sm:py-3">
        <HomeBannerCarousel banners={banners} autoplay intervalMs={5000} />
      </div>
    </div>
  );
}
