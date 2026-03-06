import { Link } from "@tanstack/react-router";
import { BookOpen, Heart } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`;

  return (
    <footer className="bg-background text-muted-foreground mt-16 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-sm bg-secondary border border-border flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <span className="font-display text-lg font-bold text-foreground">
                Knotixia
              </span>
            </div>
            <p className="text-sm leading-relaxed font-sans max-w-xs">
              A curated encyclopedia of knowledge — thoughtfully organized,
              beautifully presented.
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-sans font-medium">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm font-sans">
              <li>
                <Link
                  to="/"
                  className="hover:text-foreground transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  search={{ q: "" }}
                  className="hover:text-foreground transition-colors"
                >
                  Search
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="hover:text-foreground transition-colors"
                >
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Admin */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-sans font-medium">
              Manage
            </h4>
            <ul className="space-y-2 text-sm font-sans">
              <li>
                <Link
                  to="/admin/articles/new"
                  className="hover:text-foreground transition-colors"
                >
                  New Article
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/categories"
                  className="hover:text-foreground transition-colors"
                >
                  Categories
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground font-sans">
            © {year} Knotixia. All rights reserved.
          </p>
          <a
            href={caffeineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 font-sans"
          >
            Built with <Heart className="w-3 h-3 text-muted-foreground/70" />{" "}
            using{" "}
            <span className="underline underline-offset-2">caffeine.ai</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
