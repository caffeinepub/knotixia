import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Award, BookOpen, Eye, LogIn, LogOut, TrendingUp } from "lucide-react";
import SeoHead from "../components/SeoHead";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useRankSystem } from "../hooks/useRankSystem";

const TIER_COLORS: Record<string, string> = {
  Newcomer: "text-muted-foreground",
  Explorer: "text-emerald-700",
  Scholar: "text-blue-700",
  Sage: "text-violet-700",
  Grandmaster: "text-amber-600",
};

const TIER_BG: Record<string, string> = {
  Newcomer: "bg-secondary border-border",
  Explorer: "bg-emerald-50 border-emerald-200",
  Scholar: "bg-blue-50 border-blue-200",
  Sage: "bg-violet-50 border-violet-200",
  Grandmaster: "bg-amber-50 border-amber-200",
};

export default function ProfilePage() {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = !!identity && !identity.getPrincipal().isAnonymous();
  const { rankInfo } = useRankSystem();

  const tierColor = TIER_COLORS[rankInfo.tier] ?? "text-foreground";
  const tierBg = TIER_BG[rankInfo.tier] ?? "bg-secondary border-border";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <SeoHead
        title="My Profile — Knotixia"
        description="Your Knotixia reader rank, reading progress, and account."
        canonicalPath="/profile"
      />

      {/* Page title */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-foreground">
          My Profile
        </h1>
        <p className="text-muted-foreground font-sans mt-1 text-sm">
          Your reading rank and activity on Knotixia.
        </p>
      </div>

      {/* Login card */}
      <div
        data-ocid="profile.login_card"
        className="border border-border rounded-lg p-6 mb-6 bg-card"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="font-sans font-medium text-foreground text-sm">
              {isLoggedIn ? "Signed in with Internet Identity" : "Sign in"}
            </p>
            {isLoggedIn && (
              <p className="text-xs text-muted-foreground font-sans mt-0.5 font-mono truncate max-w-xs">
                {identity.getPrincipal().toText()}
              </p>
            )}
            {!isLoggedIn && (
              <p className="text-xs text-muted-foreground font-sans mt-0.5">
                Sign in to save your rank across devices.
              </p>
            )}
          </div>
          {isLoggedIn ? (
            <Button
              variant="outline"
              size="sm"
              onClick={clear}
              data-ocid="profile.logout_button"
              className="font-sans gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={login}
              disabled={isLoggingIn || isInitializing}
              data-ocid="profile.login_button"
              className="font-sans gap-1.5 bg-foreground text-background hover:bg-foreground/85"
            >
              <LogIn className="w-3.5 h-3.5" />
              {isLoggingIn ? "Signing in…" : "Sign in"}
            </Button>
          )}
        </div>
      </div>

      {/* Rank card */}
      <div
        data-ocid="profile.rank_card"
        className={`border rounded-lg p-6 mb-6 ${tierBg}`}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center">
            <Award className={`w-5 h-5 ${tierColor}`} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans font-medium">
              Current Rank
            </p>
            <p className={`font-display text-2xl font-bold ${tierColor}`}>
              {rankInfo.tier}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        {rankInfo.nextTier && (
          <div className="mb-4">
            <div className="flex justify-between text-xs font-sans text-muted-foreground mb-1.5">
              <span>{rankInfo.tier}</span>
              <span>
                {rankInfo.score} / {rankInfo.nextTierScore} pts →{" "}
                {rankInfo.nextTier}
              </span>
            </div>
            <div
              data-ocid="profile.rank_progress"
              className="w-full h-2 rounded-full bg-background border border-border overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-foreground transition-all duration-500"
                style={{ width: `${rankInfo.progress}%` }}
              />
            </div>
          </div>
        )}

        {rankInfo.tier === "Grandmaster" && (
          <p className="text-sm font-sans text-amber-700 font-medium">
            You've reached the highest rank. Legendary status!
          </p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          {
            icon: <TrendingUp className="w-4 h-4" />,
            label: "Total Score",
            value: rankInfo.score,
            ocid: "profile.score_stat",
          },
          {
            icon: <BookOpen className="w-4 h-4" />,
            label: "Articles Read",
            value: rankInfo.articlesRead,
            ocid: "profile.articles_stat",
          },
          {
            icon: <Eye className="w-4 h-4" />,
            label: "Ads Viewed",
            value: rankInfo.adViews,
            ocid: "profile.ads_stat",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            data-ocid={stat.ocid}
            className="border border-border rounded-lg p-4 text-center bg-card"
          >
            <div className="flex justify-center text-muted-foreground mb-2">
              {stat.icon}
            </div>
            <p className="font-display text-2xl font-bold text-foreground">
              {stat.value}
            </p>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Rank table */}
      <div className="border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-secondary/40">
          <h2 className="font-sans text-sm font-semibold text-foreground">
            Rank Tiers
          </h2>
        </div>
        <div className="divide-y divide-border">
          {[
            { name: "Newcomer", min: 0, max: 4 },
            { name: "Explorer", min: 5, max: 14 },
            { name: "Scholar", min: 15, max: 29 },
            { name: "Sage", min: 30, max: 59 },
            { name: "Grandmaster", min: 60, max: null },
          ].map((tier, i) => {
            const isActive = rankInfo.tier === tier.name;
            return (
              <div
                key={tier.name}
                data-ocid={`profile.tier.${i + 1}`}
                className={`flex items-center justify-between px-4 py-3 text-sm font-sans ${
                  isActive ? "bg-secondary/60 font-semibold" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  {isActive && (
                    <Award className={`w-4 h-4 ${TIER_COLORS[tier.name]}`} />
                  )}
                  <span
                    className={
                      isActive
                        ? TIER_COLORS[tier.name]
                        : "text-muted-foreground"
                    }
                  >
                    {tier.name}
                  </span>
                </div>
                <span className="text-muted-foreground text-xs">
                  {tier.max !== null
                    ? `${tier.min}–${tier.max} pts`
                    : `${tier.min}+ pts`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link
          to="/"
          className="text-sm text-muted-foreground hover:text-foreground font-sans underline underline-offset-2 transition-colors"
          data-ocid="profile.home_link"
        >
          Read more articles to level up
        </Link>
      </div>
    </div>
  );
}
