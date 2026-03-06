import { Link } from "@tanstack/react-router";
import { BookOpen, Heart } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`;

  return (
    <footer className="bg-navy-deep text-parchment/70 mt-16 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-sm bg-gold/20 border border-gold/40 flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5 text-gold" />
              </div>
              <span className="font-display text-lg font-bold text-parchment">
                Knotixia
              </span>
            </div>
            <p className="text-sm leading-relaxed text-parchment/50 font-sans max-w-xs">
              A curated encyclopedia of knowledge — thoughtfully organized,
              beautifully presented.
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-gold font-sans font-medium">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm font-sans">
              <li>
                <Link to="/" className="hover:text-gold transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  search={{ q: "" }}
                  className="hover:text-gold transition-colors"
                >
                  Search
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-gold transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Admin */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-gold font-sans font-medium">
              Manage
            </h4>
            <ul className="space-y-2 text-sm font-sans">
              <li>
                <Link
                  to="/admin/articles/new"
                  className="hover:text-gold transition-colors"
                >
                  New Article
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/categories"
                  className="hover:text-gold transition-colors"
                >
                  Categories
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-parchment/40 font-sans">
            © {year} Knotixia. All rights reserved.
          </p>
          <a
            href={caffeineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-parchment/40 hover:text-gold transition-colors flex items-center gap-1 font-sans"
          >
            Built with <Heart className="w-3 h-3 text-gold/70" /> using{" "}
            <span className="underline underline-offset-2">caffeine.ai</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
