import Link from "next/link";

import { BlogCard } from "@/components/blog/BlogCard";
import { ArrowLeft } from "@/components/icons";
import type { BlogPostSummary } from "@/lib/blog";

type Props = {
  title?: string;
  subtitle?: string;
  posts: BlogPostSummary[];
  href?: string;
  hrefLabel?: string;
  columns?: "2" | "3" | "4";
};

const COLS: Record<NonNullable<Props["columns"]>, string> = {
  "2": "sm:grid-cols-2",
  "3": "sm:grid-cols-2 lg:grid-cols-3",
  "4": "sm:grid-cols-2 lg:grid-cols-4",
};

/** باکس مقالات برای صفحه اصلی / صفحه‌ساز */
export function BlogArticles({
  title = "آخرین مقالات",
  subtitle,
  posts,
  href = "/blog",
  hrefLabel = "همه مقالات",
  columns = "3",
}: Props) {
  if (!posts.length) return null;

  return (
    <section className="shop-container py-5 sm:py-7">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold sm:text-xl">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-muted sm:text-sm">{subtitle}</p> : null}
        </div>
        {href ? (
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[var(--accent)] transition hover:opacity-80"
          >
            {hrefLabel}
            <ArrowLeft className="h-4 w-4" />
          </Link>
        ) : null}
      </div>
      <div className={`grid gap-4 ${COLS[columns] || COLS["3"]}`}>
        {posts.map((post, i) => (
          <BlogCard key={post.id} post={post} priority={i === 0} />
        ))}
      </div>
    </section>
  );
}
