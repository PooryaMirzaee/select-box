"use client";

import { HomeBannerCarousel } from "@/components/shop/HomeBannerCarousel";
import type { HomeBanner } from "@/lib/home-banners";
import { cn } from "@/lib/utils";

type Props = {
  banners: HomeBanner[];
  autoplay?: boolean;
  intervalMs?: number;
  height?: "sm" | "md" | "lg" | string;
};

const HEIGHT: Record<string, string> = {
  sm: "[&_.relative]:min-h-[140px] sm:[&_.relative]:min-h-[180px]",
  md: "[&_.relative]:min-h-[180px] sm:[&_.relative]:min-h-[220px]",
  lg: "[&_.relative]:min-h-[220px] sm:[&_.relative]:min-h-[300px]",
};

/** کاروسل بنر در ناحیه هدر سایت */
export function HeaderCarousel({
  banners,
  autoplay = true,
  intervalMs = 5000,
  height = "md",
}: Props) {
  if (!banners.length) return null;
  return (
    <div className="border-b border-theme bg-[var(--bg)]">
      <div className={cn("shop-container py-2 sm:py-3", HEIGHT[height] || HEIGHT.md)}>
        <HomeBannerCarousel
          banners={banners}
          autoplay={autoplay}
          intervalMs={intervalMs}
        />
      </div>
    </div>
  );
}
