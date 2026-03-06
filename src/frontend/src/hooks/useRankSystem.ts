import { useCallback, useEffect, useState } from "react";

export interface RankInfo {
  tier: string;
  score: number;
  articlesRead: number;
  adViews: number;
  nextTierScore: number | null;
  nextTier: string | null;
  progress: number; // 0–100
}

const TIERS: { name: string; min: number }[] = [
  { name: "Newcomer", min: 0 },
  { name: "Explorer", min: 5 },
  { name: "Scholar", min: 15 },
  { name: "Sage", min: 30 },
  { name: "Grandmaster", min: 60 },
];

function getTierInfo(score: number): {
  tier: string;
  nextTier: string | null;
  nextTierScore: number | null;
  progress: number;
} {
  let tierIdx = 0;
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (score >= TIERS[i].min) {
      tierIdx = i;
      break;
    }
  }
  const tier = TIERS[tierIdx].name;
  const nextTierObj = TIERS[tierIdx + 1] ?? null;
  const nextTier = nextTierObj?.name ?? null;
  const nextTierScore = nextTierObj?.min ?? null;

  let progress = 100;
  if (nextTierScore !== null) {
    const current = TIERS[tierIdx].min;
    const range = nextTierScore - current;
    progress = Math.min(100, Math.round(((score - current) / range) * 100));
  }

  return { tier, nextTier, nextTierScore, progress };
}

const STORAGE_KEY = "knotixia_rank_v1";

interface RankState {
  articlesRead: string[]; // slugs
  adViews: number;
}

function loadState(): RankState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as RankState;
  } catch {
    // ignore
  }
  return { articlesRead: [], adViews: 0 };
}

function saveState(state: RankState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useRankSystem() {
  const [state, setState] = useState<RankState>(loadState);

  // Persist on every change
  useEffect(() => {
    saveState(state);
  }, [state]);

  const markArticleRead = useCallback((slug: string) => {
    setState((prev) => {
      if (prev.articlesRead.includes(slug)) return prev;
      return { ...prev, articlesRead: [...prev.articlesRead, slug] };
    });
  }, []);

  const incrementAdView = useCallback(() => {
    setState((prev) => ({ ...prev, adViews: prev.adViews + 1 }));
  }, []);

  const articlesRead = state.articlesRead.length;
  const adViews = state.adViews;
  const score = articlesRead + adViews;
  const { tier, nextTier, nextTierScore, progress } = getTierInfo(score);

  const rankInfo: RankInfo = {
    tier,
    score,
    articlesRead,
    adViews,
    nextTier,
    nextTierScore,
    progress,
  };

  return { rankInfo, markArticleRead, incrementAdView };
}
