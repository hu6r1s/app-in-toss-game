import type { PlayerProfile } from "@/lib/game/types";

const STORAGE_KEY = "vault-breaker.profile.v1";

export const DEFAULT_PROFILE: PlayerProfile = {
  coins: 240,
  bestStage: 0,
  streak: 0,
  totalClears: 0,
  lastPlayedDate: null,
  upgrades: {
    overtime: 0,
    firewall: 0,
    lens: 0,
  },
  daily: null,
};

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayKey(date = new Date()) {
  return toDateKey(date);
}

function shiftDateKey(dateKey: string, offset: number) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year ?? 1970, (month ?? 1) - 1, (day ?? 1) + offset);
  return toDateKey(date);
}

export function withFreshDaily(profile: PlayerProfile, dateKey: string) {
  if (profile.daily?.date === dateKey) {
    return profile;
  }

  return {
    ...profile,
    daily: {
      date: dateKey,
      completed: false,
      bestTimeLeft: null,
    },
  };
}

export function markPlayDay(profile: PlayerProfile, dateKey: string) {
  if (profile.lastPlayedDate === dateKey) {
    return profile;
  }

  const yesterdayKey = shiftDateKey(dateKey, -1);

  return {
    ...profile,
    lastPlayedDate: dateKey,
    streak: profile.lastPlayedDate === yesterdayKey ? profile.streak + 1 : 1,
  };
}

export function getUpgradeCost(baseCost: number, level: number) {
  return baseCost * (level + 1);
}

export function loadProfile() {
  if (typeof window === "undefined") {
    return DEFAULT_PROFILE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return DEFAULT_PROFILE;
    }

    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;

    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      upgrades: {
        ...DEFAULT_PROFILE.upgrades,
        ...parsed.upgrades,
      },
      daily: parsed.daily ?? null,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: PlayerProfile) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}
