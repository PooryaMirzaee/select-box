import Link from "next/link";

type Props = {
  text: string;
  href?: string;
};

export function HeaderAnnouncement({ text, href }: Props) {
  if (!text.trim()) return null;
  const body = (
    <p className="shop-container py-2 text-center text-xs font-medium sm:text-sm">{text}</p>
  );
  if (href?.trim()) {
    const external = /^https?:\/\//i.test(href);
    if (external) {
      return (
        <div className="border-b border-theme bg-[color-mix(in_srgb,var(--accent)_12%,var(--bg))]">
          <a href={href} target="_blank" rel="noreferrer" className="block">
            {body}
          </a>
        </div>
      );
    }
    return (
      <div className="border-b border-theme bg-[color-mix(in_srgb,var(--accent)_12%,var(--bg))]">
        <Link href={href} className="block">
          {body}
        </Link>
      </div>
    );
  }
  return (
    <div className="border-b border-theme bg-[color-mix(in_srgb,var(--accent)_12%,var(--bg))]">
      {body}
    </div>
  );
}
