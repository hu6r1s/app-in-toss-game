"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { requestRewardedAd } from "@/lib/ads/rewarded-ad";
import { buildDailyPuzzle, buildLensPreview, buildNormalPuzzle } from "@/lib/game/puzzles";
import {
  DEFAULT_PROFILE,
  getTodayKey,
  getUpgradeCost,
  loadProfile,
  markPlayDay,
  saveProfile,
  withFreshDaily,
} from "@/lib/game/storage";
import type {
  GameMode,
  PlayerProfile,
  RunState,
  Screen,
  UpgradeDefinition,
  UpgradeKey,
} from "@/lib/game/types";

const UPGRADE_DEFINITIONS: UpgradeDefinition[] = [
  {
    key: "overtime",
    name: "Overclock",
    tagline: "Clock Control",
    description: "Adds +2 seconds to every vault timer.",
    baseCost: 120,
    maxLevel: 3,
  },
  {
    key: "firewall",
    name: "Firewall Charge",
    tagline: "Error Buffer",
    description: "Adds one extra failed submission before the vault locks.",
    baseCost: 180,
    maxLevel: 2,
  },
  {
    key: "lens",
    name: "Cipher Lens",
    tagline: "Answer Preview",
    description: "Reveals the first answer digit for each level. Upgrade again to reveal two.",
    baseCost: 220,
    maxLevel: 2,
  },
];

function createRun(
  mode: GameMode,
  stage: number,
  profile: PlayerProfile,
  dateKey: string,
  score: number,
) {
  const puzzle = mode === "daily" ? buildDailyPuzzle(dateKey, profile.upgrades) : buildNormalPuzzle(stage, profile.upgrades);

  return {
    mode,
    stage,
    score,
    timeLeft: puzzle.timeLimit,
    attemptsLeft: 1 + profile.upgrades.firewall,
    input: "",
    puzzle,
    status: "playing",
    continueUsed: false,
    doubleUsed: false,
    earnedCoins: 0,
  } satisfies RunState;
}

export function useVaultBreaker() {
  const [profile, setProfile] = useState<PlayerProfile>(DEFAULT_PROFILE);
  const [screen, setScreen] = useState<Screen>("home");
  const [run, setRun] = useState<RunState | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [isPending, startTransition] = useTransition();
  const todayKey = getTodayKey();

  useEffect(() => {
    const loaded = withFreshDaily(loadProfile(), todayKey);
    setProfile(loaded);
    setHydrated(true);
  }, [todayKey]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    saveProfile(profile);
  }, [hydrated, profile]);

  useEffect(() => {
    if (!run || screen !== "play" || run.status !== "playing") {
      return;
    }

    const timer = window.setInterval(() => {
      setRun((current) => {
        if (!current || current.status !== "playing") {
          return current;
        }

        if (current.timeLeft <= 1) {
          return {
            ...current,
            timeLeft: 0,
            status: "failed",
            input: "",
          };
        }

        return {
          ...current,
          timeLeft: current.timeLeft - 1,
        };
      });
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [run, screen]);

  const freshProfile = useMemo(() => withFreshDaily(profile, todayKey), [profile, todayKey]);
  const dailyPuzzle = useMemo(
    () => buildDailyPuzzle(todayKey, freshProfile.upgrades),
    [freshProfile.upgrades, todayKey],
  );
  const lensPreview = run ? buildLensPreview(run.puzzle.answer, freshProfile.upgrades.lens) : "_ _ _ _";

  function openHome() {
    startTransition(() => {
      setScreen("home");
      setRun(null);
    });
  }

  function openDailyHub() {
    startTransition(() => {
      setScreen("daily");
      setRun(null);
    });
  }

  function openLab() {
    startTransition(() => {
      setScreen("lab");
      setRun(null);
    });
  }

  function startNormalRun() {
    startTransition(() => {
      const nextProfile = withFreshDaily(profile, todayKey);
      setProfile(nextProfile);
      setRun(createRun("normal", 1, nextProfile, todayKey, 0));
      setScreen("play");
    });
  }

  function startDailyRun() {
    startTransition(() => {
      const nextProfile = withFreshDaily(profile, todayKey);
      setProfile(nextProfile);
      setRun(createRun("daily", 1, nextProfile, todayKey, 0));
      setScreen("play");
    });
  }

  function appendDigit(digit: string) {
    setRun((current) => {
      if (!current || current.status !== "playing" || current.input.length >= 4) {
        return current;
      }

      return {
        ...current,
        input: `${current.input}${digit}`,
      };
    });
  }

  function eraseDigit() {
    setRun((current) => {
      if (!current || current.status !== "playing" || current.input.length === 0) {
        return current;
      }

      return {
        ...current,
        input: current.input.slice(0, -1),
      };
    });
  }

  function clearInput() {
    setRun((current) => {
      if (!current || current.status !== "playing") {
        return current;
      }

      return {
        ...current,
        input: "",
      };
    });
  }

  function submitInput() {
    if (!run || run.status !== "playing" || run.input.length !== 4) {
      return;
    }

    if (run.input !== run.puzzle.answer) {
      setRun((current) => {
        if (!current || current.status !== "playing") {
          return current;
        }

        const attemptsLeft = current.attemptsLeft - 1;

        return {
          ...current,
          attemptsLeft,
          input: "",
          status: attemptsLeft <= 0 ? "failed" : current.status,
        };
      });

      return;
    }

    const stagedProfile = markPlayDay(withFreshDaily(profile, todayKey), todayKey);
    let earnedCoins = run.puzzle.reward;
    let nextDaily = stagedProfile.daily;

    if (run.mode === "daily" && nextDaily) {
      if (!nextDaily.completed) {
        nextDaily = {
          ...nextDaily,
          completed: true,
          bestTimeLeft: run.timeLeft,
        };
      } else {
        earnedCoins = 60;
        nextDaily = {
          ...nextDaily,
          bestTimeLeft:
            nextDaily.bestTimeLeft === null
              ? run.timeLeft
              : Math.max(nextDaily.bestTimeLeft, run.timeLeft),
        };
      }
    }

    const nextProfile = {
      ...stagedProfile,
      coins: stagedProfile.coins + earnedCoins,
      bestStage:
        run.mode === "normal" ? Math.max(stagedProfile.bestStage, run.stage) : stagedProfile.bestStage,
      totalClears: stagedProfile.totalClears + 1,
      daily: nextDaily,
    };

    setProfile(nextProfile);
    setRun({
      ...run,
      status: "cleared",
      earnedCoins,
      input: run.puzzle.answer,
    });
  }

  function restartRun() {
    if (!run) {
      return;
    }

    const nextProfile = withFreshDaily(profile, todayKey);

    startTransition(() => {
      setProfile(nextProfile);
      setRun(createRun(run.mode, run.mode === "normal" ? run.stage : 1, nextProfile, todayKey, run.score));
      setScreen("play");
    });
  }

  function advanceRun() {
    if (!run || run.status !== "cleared") {
      return;
    }

    if (run.mode === "daily") {
      startTransition(() => {
        setRun(null);
        setScreen("daily");
      });
      return;
    }

    const nextProfile = withFreshDaily(profile, todayKey);
    const nextScore = run.score + run.earnedCoins + run.timeLeft * 10;

    startTransition(() => {
      setProfile(nextProfile);
      setRun(createRun("normal", run.stage + 1, nextProfile, todayKey, nextScore));
      setScreen("play");
    });
  }

  async function continueRunWithReward() {
    if (!run || run.status !== "failed" || run.continueUsed) {
      return;
    }

    const result = await requestRewardedAd("continue");

    if (!result.granted) {
      return;
    }

    setRun((current) => {
      if (!current || current.status !== "failed") {
        return current;
      }

      return {
        ...current,
        status: "playing",
        continueUsed: true,
        timeLeft: current.timeLeft + 8,
        attemptsLeft: Math.max(1, profile.upgrades.firewall),
        input: "",
      };
    });
  }

  async function doubleReward() {
    if (!run || run.status !== "cleared" || run.doubleUsed || run.earnedCoins <= 0) {
      return;
    }

    const result = await requestRewardedAd("double");

    if (!result.granted) {
      return;
    }

    setProfile((current) => ({
      ...current,
      coins: current.coins + run.earnedCoins,
    }));
    setRun((current) => {
      if (!current || current.status !== "cleared") {
        return current;
      }

      return {
        ...current,
        doubleUsed: true,
        earnedCoins: current.earnedCoins * 2,
      };
    });
  }

  function buyUpgrade(key: UpgradeKey) {
    const definition = UPGRADE_DEFINITIONS.find((upgrade) => upgrade.key === key);

    if (!definition) {
      return;
    }

    const level = profile.upgrades[key];
    const cost = getUpgradeCost(definition.baseCost, level);

    if (level >= definition.maxLevel || cost > profile.coins) {
      return;
    }

    setProfile((current) => ({
      ...current,
      coins: current.coins - cost,
      upgrades: {
        ...current.upgrades,
        [key]: current.upgrades[key] + 1,
      },
    }));
  }

  function leaveRun() {
    startTransition(() => {
      setRun(null);
      setScreen("home");
    });
  }

  const upgradeDefinitions = UPGRADE_DEFINITIONS.map((definition) => {
    const level = freshProfile.upgrades[definition.key];
    const cost = getUpgradeCost(definition.baseCost, level);

    return {
      ...definition,
      cost,
      maxed: level >= definition.maxLevel,
      borderColor:
        definition.key === "overtime"
          ? "rgba(34,211,182,0.2)"
          : definition.key === "firewall"
            ? "rgba(255,200,87,0.2)"
            : "rgba(30,159,255,0.2)",
      titleColor:
        definition.key === "overtime"
          ? "#79e2cb"
          : definition.key === "firewall"
            ? "#ffd67e"
            : "#93d4ff",
      buttonBg:
        definition.key === "overtime"
          ? "linear-gradient(135deg,#24d4b7,#1e9fff)"
          : definition.key === "firewall"
            ? "linear-gradient(135deg,#ffd166,#ff8b38)"
            : "linear-gradient(135deg,#82e7ff,#6e8bff)",
    };
  });

  const dailyProgress = freshProfile.daily;
  const dailyPreview = {
    puzzle: dailyPuzzle,
    rewardText: `${dailyPuzzle.reward} coins`,
    bestTimeText:
      dailyProgress?.bestTimeLeft !== null && dailyProgress?.bestTimeLeft !== undefined
        ? `${dailyProgress.bestTimeLeft}s left`
        : "No clear yet",
    statusText: dailyProgress?.completed ? "Completed" : "Open",
    summary: `${dailyPuzzle.difficultyLabel} Signal ${dailyPuzzle.interceptedCode} rotates daily.`,
  };

  return {
    hydrated,
    isPending,
    profile: freshProfile,
    screen,
    run,
    lensPreview,
    dailyPreview,
    upgradeDefinitions,
    openHome,
    openDailyHub,
    openLab,
    startNormalRun,
    startDailyRun,
    appendDigit,
    eraseDigit,
    clearInput,
    submitInput,
    restartRun,
    advanceRun,
    continueRunWithReward,
    doubleReward,
    buyUpgrade,
    leaveRun,
  };
}
