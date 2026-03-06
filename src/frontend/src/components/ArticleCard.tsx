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
      <Link to="/article/$slug" params={{ slug: article.slug }}>
        <article
          data-ocid={ocid}
          className="group relative overflow-hidden rounded-lg bg-card border border-border shadow-card hover:shadow-card-hover transition-all duration-300 h-full flex flex-col"
        >
          {article.coverImageUrl && (
            <div className="relative h-52 overflow-hidden bg-parchment-dark">
              <img
                src={article.coverImageUrl}
                alt={article.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
          )}
          {!article.coverImageUrl && (
            <div className="h-52 bg-gradient-to-br from-parchment-dark to-navy/10 flex items-center justify-center">
              <span className="font-display text-4xl font-bold text-navy/20">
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
            <h3 className="font-display text-lg font-bold text-foreground group-hover:text-navy transition-colors line-clamp-2 mb-2">
              {article.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 font-sans leading-relaxed flex-1">
              {article.summary}
            </p>
            <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground font-sans">
              {article.author && (
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {article.author}
                </span>
              )}
              {article.createdAt > 0n && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDate(article.createdAt)}
                </span>
              )}
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link to="/article/$slug" params={{ slug: article.slug }}>
      <article
        data-ocid={ocid}
        className="group flex gap-4 p-4 rounded-lg hover:bg-secondary/60 transition-colors border border-transparent hover:border-border"
      >
        {article.coverImageUrl && (
          <div className="shrink-0 w-20 h-16 rounded overflow-hidden bg-parchment-dark">
            <img
              src={article.coverImageUrl}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        )}
        {!article.coverImageUrl && (
          <div className="shrink-0 w-20 h-16 rounded bg-gradient-to-br from-parchment-dark to-navy/10 flex items-center justify-center">
            <span className="font-display text-xl font-bold text-navy/30">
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
          <h3 className="font-display font-semibold text-foreground group-hover:text-navy transition-colors line-clamp-1 text-base">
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
