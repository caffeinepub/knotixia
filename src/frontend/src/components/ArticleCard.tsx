import { Link } from "@tanstack/react-router";
import { Calendar, User } from "lucide-react";
import type { Article } from "../hooks/useQueries";
import CategoryBadge from "./CategoryBadge";

interface ArticleCardProps {
  article: Article;
  ocid?: string;
  featured?: boolean;
}

function formatDate(ts: bigint): string {
  const ms = Number(ts);
  if (ms === 0) return "";
  const d = new Date(ms);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ArticleCard({
  article,
  ocid,
  featured = false,
}: ArticleCardProps) {
  if (featured) {
    return (
      <Link
        to="/article/$slug"
        params={{ slug: article.slug }}
        aria-label={`Read article: ${article.title}`}
      >
        <article
          data-ocid={ocid}
          className="group relative overflow-hidden rounded-sm bg-card border border-border transition-colors duration-200 h-full flex flex-col hover:border-foreground/20"
        >
          {article.coverImageUrl ? (
            <div className="relative h-52 overflow-hidden bg-secondary">
              <img
                src={article.coverImageUrl}
                alt={article.title}
                width={600}
                height={208}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"
                aria-hidden="true"
              />
            </div>
          ) : (
            <div
              className="h-52 bg-secondary flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="font-display text-4xl font-bold text-muted-foreground/30">
                {article.title.charAt(0)}
              </span>
            </div>
          )}
          <div className="p-5 flex flex-col flex-1">
            <div className="flex flex-wrap gap-1.5 mb-3">
              {article.categories.slice(0, 2).map((cat) => (
                <CategoryBadge key={cat} category={cat} size="sm" />
              ))}
            </div>
            <h3 className="font-display text-lg font-bold text-foreground transition-colors line-clamp-2 mb-2">
              {article.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 font-sans leading-relaxed flex-1">
              {article.summary}
            </p>
            <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground font-sans">
              {article.author && (
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" aria-hidden="true" />
                  <span>{article.author}</span>
                </span>
              )}
              {article.createdAt > 0n && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" aria-hidden="true" />
                  <time
                    dateTime={new Date(Number(article.createdAt)).toISOString()}
                  >
                    {formatDate(article.createdAt)}
                  </time>
                </span>
              )}
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link
      to="/article/$slug"
      params={{ slug: article.slug }}
      aria-label={`Read article: ${article.title}`}
    >
      <article
        data-ocid={ocid}
        className="group flex gap-4 p-4 rounded-sm hover:bg-secondary/50 transition-colors border border-transparent hover:border-border"
      >
        {article.coverImageUrl ? (
          <div className="shrink-0 w-20 h-16 rounded-sm overflow-hidden bg-secondary">
            <img
              src={article.coverImageUrl}
              alt={article.title}
              width={80}
              height={64}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        ) : (
          <div
            className="shrink-0 w-20 h-16 rounded-sm bg-secondary flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="font-display text-xl font-bold text-muted-foreground/30">
              {article.title.charAt(0)}
            </span>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap gap-1 mb-1">
            {article.categories.slice(0, 1).map((cat) => (
              <CategoryBadge key={cat} category={cat} size="xs" />
            ))}
          </div>
          <h3 className="font-display font-semibold text-foreground transition-colors line-clamp-1 text-base">
            {article.title}
          </h3>
          <p className="text-xs text-muted-foreground line-clamp-1 font-sans mt-0.5">
            {article.summary}
          </p>
        </div>
      </article>
    </Link>
  );
}
