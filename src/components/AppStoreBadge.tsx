import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/site";

/**
 * Apple's "Download on the App Store" badge, linked to the listing (live since 2026-12-25, J-20261225-1). It sits
 * before the Google Play badge, the same height, in rows that are top-aligned (items-start) so the Google Play badge
 * and its "Coming soon" line stay level. Use Apple's own artwork only (public/badges/app-store-badge.svg, from
 * Apple's marketing tools, the same file as on workout.ironbuddy.fit), never a redrawn badge.
 */
export function AppStoreBadge({
  className,
  compact = false,
  lazy = false,
}: {
  className?: string;
  compact?: boolean;
  /** Set for instances below the fold so the badge does not compete with the hero image. */
  lazy?: boolean;
}) {
  const size = compact ? "h-10" : "h-12 sm:h-[53px]";
  return (
    <a
      href={siteConfig.appStoreUrl}
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center press rounded-[10px] transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        size,
        className,
      )}
    >
      {/* The alt text is the link's accessible name and the anchor text search engines read. */}
      <img
        src="/badges/app-store-badge.svg"
        alt="Download IronBuddy on the App Store"
        width={159}
        height={53}
        decoding="async"
        loading={lazy ? "lazy" : undefined}
        className={cn("w-auto", size)}
      />
    </a>
  );
}
