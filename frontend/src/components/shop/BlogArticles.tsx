import Link from "next/link";
import Image from "next/image";

import { BlogCard } from "@/components/blog/BlogCard";
import { ArrowLeft, Clock } from "@/components/icons";
import type { BlogPostSummary } from "@/lib/blog";
import { formatBlogDate } from "@/lib/blog";
import { mediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";

export type BlogArticlesLayout = "grid" | "rail" | "featured";

export type BlogArticleItem = BlogPostSummary & { href?: string | null };

type Props = {
  title?: string;
  subtitle?: string;
  posts: BlogArticleItem[];
  href?: string;
  hrefLabel?: string;
  columns?: "2" | "3" | "4";
  layout?: BlogArticlesLayout;
};

const COLS: Record<NonNullable<Props["columns"]>, string> = {
  "2": "sm:grid-cols-2",
  "3": "sm:grid-cols-2 lg:grid-cols-3",
  "4": "sm:grid-cols-2 lg:grid-cols-4",
};

function CompactCard({ post }: { post: BlogArticleItem }) {
  const target = (post.href || `/blog/${post.slug}`).trim();
  const external = /^https?:\/\//i.test(target);
  const body = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden bg-surface">
        {post.cover_image_url ? (
          <Image
            src={mediaUrl(post.cover_image_url)}
            alt={post.title}
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 70vw, 280px"
          />
        ) : (
          <div className="absolute inset-0 hero-accent-glow" aria-hidden />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        {post.category ? (
          <span className="mb-1 text-[11px] font-medium text-[var(--accent)]">{post.category.name_fa}</span>
        ) : null}
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug transition group-hover:text-[var(--accent)]">
          {post.title}
        </h3>
        <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-muted">
          {post.published_at ? <time>{formatBlogDate(post.published_at)}</time> : null}
          {post.reading_time_minutes ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {post.reading_time_minutes} دقیقه
            </span>
          ) : null}
        </div>
      </div>
    </>
  );

  const cls =
    "group relative flex w-[15.5rem] shrink-0 flex-col overflow-hidden rounded-2xl border border-theme bg-card transition duration-300 hover:border-[color-mix(in_srgb,var(--accent)_40%,var(--border))] hover:shadow-[var(--shadow-soft)] sm:w-[17rem]";

  if (external) {
    return (
      <a href={target} target="_blank" rel="noreferrer" className={cls}>
        {body}
      </a>
    );
  }
  return (
    <Link href={target} className={cls}>
      {body}
    </Link>
  );
}

/** باکس مقالات برای صفحه اصلی / صفحه‌ساز */
export function BlogArticles({
  title = "آخرین مقالات",
  subtitle,
  posts,
  href = "/blog",
  hrefLabel = "همه مقالات",
  columns = "3",
  layout = "grid",
}: Props) {
  if (!posts.length) return null;

  const header = (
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
  );

  if (layout === "rail") {
    return (
      <section className="shop-container py-5 sm:py-7">
        {header}
        <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
          {posts.map((post) => (
            <CompactCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    );
  }

  if (layout === "featured" && posts.length) {
    const [first, ...rest] = posts;
    return (
      <section className="shop-container py-5 sm:py-7">
        {header}
        <div className="space-y-4">
          <BlogCard post={first} variant="featured" priority href={first.href} />
          {rest.length ? (
            <div className={cn("grid gap-4", COLS[columns] || COLS["3"])}>
              {rest.map((post) => (
                <BlogCard key={post.id} post={post} href={post.href} />
              ))}
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="shop-container py-5 sm:py-7">
      {header}
      <div className={cn("grid gap-4", COLS[columns] || COLS["3"])}>
        {posts.map((post, i) => (
          <BlogCard key={post.id} post={post} priority={i === 0} href={post.href} />
        ))}
      </div>
    </section>
  );
}
