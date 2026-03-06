import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import {
  Award,
  LogIn,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useRankSystem } from "../hooks/useRankSystem";

const TIER_COLORS: Record<string, string> = {
  Newcomer: "text-muted-foreground",
  Explorer: "text-emerald-700",
  Scholar: "text-blue-700",
  Sage: "text-violet-700",
  Grandmaster: "text-amber-600",
};

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const { rankInfo } = useRankSystem();

  const isLoggedIn = !!identity && !identity.getPrincipal().isAnonymous();
  const tierColor = TIER_COLORS[rankInfo.tier] ?? "text-foreground";

  // Close menu on route change
  useEffect(() => {
    const unsub = router.subscribe("onResolved", () => setMenuOpen(false));
    return unsub;
  }, [router]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      navigate({ to: "/search", search: { q: query.trim() } });
      setQuery("");
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-background text-foreground border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            data-ocid="nav.home_link"
            aria-label="Knotixia — Home"
            className="flex items-center"
          >
            <img
              src="/assets/generated/knotixia-logo-transparent.dim_400x100.png"
              alt="Knotixia"
              width={160}
              height={40}
              className="h-9 w-auto object-contain"
              loading="eager"
              fetchPriority="high"
            />
          </Link>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            aria-label="Search the encyclopedia"
            className="hidden md:flex flex-1 max-w-lg mx-8"
          >
            <div className="relative w-full">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="nav-search" className="sr-only">
                Search articles
              </label>
              <Input
                id="nav-search"
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the encyclopedia…"
                data-ocid="nav.search_input"
                className="pl-9 bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-foreground/30 font-sans text-sm h-9"
              />
            </div>
          </form>

          {/* Desktop nav */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1"
          >
            <Link
              to="/"
              data-ocid="nav.home_tab"
              className="px-3 py-1.5 text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
            >
              Home
            </Link>
            <Link
              to="/admin"
              data-ocid="nav.admin_link"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              Admin
            </Link>

            {/* Rank badge (profile link) */}
            <Link
              to="/profile"
              data-ocid="nav.profile_link"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-sans transition-colors hover:text-foreground ${
                rankInfo.tier !== "Newcomer"
                  ? tierColor
                  : "text-muted-foreground"
              }`}
              title={`${rankInfo.tier} — ${rankInfo.score} pts`}
            >
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">{rankInfo.tier}</span>
            </Link>

            {/* Login / Logout */}
            {isLoggedIn ? (
              <div className="flex items-center gap-1">
                <Link
                  to="/profile"
                  data-ocid="nav.user_link"
                  className="flex items-center gap-1.5 px-2 py-1.5 text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                >
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clear}
                  data-ocid="nav.logout_button"
                  className="font-sans text-muted-foreground hover:text-foreground gap-1.5 text-sm h-8"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={login}
                disabled={isLoggingIn || isInitializing}
                data-ocid="nav.login_button"
                className="font-sans gap-1.5 text-sm h-8 ml-1"
              >
                <LogIn className="w-3.5 h-3.5" />
                {isLoggingIn ? "Signing in…" : "Sign in"}
              </Button>
            )}
          </nav>

          {/* Mobile menu toggle */}
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            data-ocid="nav.menu_toggle"
            className="md:hidden text-foreground hover:text-foreground hover:bg-secondary"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile navigation"
          className="md:hidden bg-background border-t border-border px-4 py-3 space-y-3"
        >
          <form
            onSubmit={handleSearch}
            aria-label="Search the encyclopedia"
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="mobile-search" className="sr-only">
                Search articles
              </label>
              <Input
                id="mobile-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                data-ocid="nav.mobile_search_input"
                className="pl-9 bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-foreground/30 font-sans text-sm h-9"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              className="bg-foreground text-background hover:bg-foreground/85 font-sans"
            >
              Search
            </Button>
          </form>
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              className="px-2 py-2 text-muted-foreground hover:text-foreground text-sm font-sans"
              data-ocid="nav.mobile_home_link"
            >
              Home
            </Link>
            <Link
              to="/admin"
              className="px-2 py-2 text-muted-foreground hover:text-foreground text-sm font-sans flex items-center gap-1.5"
              data-ocid="nav.mobile_admin_link"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              Admin
            </Link>
            <Link
              to="/profile"
              data-ocid="nav.mobile_profile_link"
              className={`px-2 py-2 text-sm font-sans flex items-center gap-1.5 ${
                rankInfo.tier !== "Newcomer"
                  ? tierColor
                  : "text-muted-foreground"
              }`}
            >
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              My Rank: {rankInfo.tier}
            </Link>
            {isLoggedIn ? (
              <button
                type="button"
                onClick={clear}
                data-ocid="nav.mobile_logout_button"
                className="px-2 py-2 text-muted-foreground hover:text-foreground text-sm font-sans flex items-center gap-1.5 text-left"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={login}
                disabled={isLoggingIn || isInitializing}
                data-ocid="nav.mobile_login_button"
                className="px-2 py-2 text-muted-foreground hover:text-foreground text-sm font-sans flex items-center gap-1.5 text-left disabled:opacity-50"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                {isLoggingIn ? "Signing in…" : "Sign in"}
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
