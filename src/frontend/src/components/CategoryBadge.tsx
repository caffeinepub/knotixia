import { Link } from "@tanstack/react-router";

interface CategoryBadgeProps {
  category: string;
  size?: "xs" | "sm" | "md";
  asLink?: boolean;
}

function getCategoryClass(category: string): string {
  const lower = category.toLowerCase();
  if (
    lower.includes("science") ||
    lower.includes("biology") ||
    lower.includes("physics") ||
    lower.includes("chemistry")
  ) {
    return "cat-science";
  }
  if (
    lower.includes("history") ||
    lower.includes("ancient") ||
    lower.includes("medieval") ||
    lower.includes("war")
  ) {
    return "cat-history";
  }
  if (
    lower.includes("art") ||
    lower.includes("music") ||
    lower.includes("literature") ||
    lower.includes("film") ||
    lower.includes("cultur")
  ) {
    return "cat-arts";
  }
  if (
    lower.includes("tech") ||
    lower.includes("computer") ||
    lower.includes("digital") ||
    lower.includes("software") ||
    lower.includes("internet")
  ) {
    return "cat-technology";
  }
  if (
    lower.includes("philosoph") ||
    lower.includes("religion") ||
    lower.includes("ethic") ||
    lower.includes("logic")
  ) {
    return "cat-philosophy";
  }
  if (
    lower.includes("geo") ||
    lower.includes("country") ||
    lower.includes("city") ||
    lower.includes("map") ||
    lower.includes("travel")
  ) {
    return "cat-geography";
  }
  return "cat-default";
}

export default function CategoryBadge({
  category,
  size = "sm",
  asLink = true,
}: CategoryBadgeProps) {
  const cls = getCategoryClass(category);
  const sizeClasses =
    size === "xs"
      ? "text-[10px] px-1.5 py-0.5"
      : size === "sm"
        ? "text-xs px-2 py-0.5"
        : "text-sm px-2.5 py-1";

  const badge = (
    <span
      className={`inline-flex items-center rounded-full font-sans font-medium ${cls} ${sizeClasses}`}
    >
      {category}
    </span>
  );

  if (asLink) {
    return (
      <Link
        to="/category/$slug"
        params={{ slug: category.toLowerCase().replace(/\s+/g, "-") }}
        onClick={(e) => e.stopPropagation()}
      >
        {badge}
      </Link>
    );
  }

  return badge;
}
