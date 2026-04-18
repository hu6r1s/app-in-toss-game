"use client";

import { useState, useTransition } from "react";
import { requestRewardedAd } from "@/lib/ads/rewarded-ad";
import {
  buildPaintedCounts,
  buildRuntimeLevel,
  LEVELS,
} from "@/lib/game/levels";
import type { GameSession } from "@/lib/game/types";

function createSession(levelIndex: number): GameSession {
  const level = LEVELS[levelIndex];
  const runtime = buildRuntimeLevel(level);

  return {
    runtime,
    levelIndex,
    paintedKeys: [],
    currentBatchIndex: 0,
    currentBatchProgress: 0,
    score: 0,
    combo: 0,
    mistakesLeft: level.lives,
    status: "playing",
    rewardState: {
      continueUsed: false,
      unlockUsed: false,
    },
  };
}

export function usePaletteStackGame() {
  const [session, setSession] = useState<GameSession>(() => createSession(0));
  const [isPending, startTransition] = useTransition();
  const currentBatch = session.runtime.batches[session.currentBatchIndex] ?? null;

  function paintCell(row: number, col: number) {
    setSession((current) => {
      if (current.status !== "playing") {
        return current;
      }

      const batch = current.runtime.batches[current.currentBatchIndex];
      const key = `${row}-${col}`;

      if (!batch || current.paintedKeys.includes(key)) {
        return current;
      }

      const targetColor = current.runtime.cellColors[row]?.[col];

      if (!targetColor) {
        return current;
      }

      if (targetColor !== batch.color) {
        const mistakesLeft = current.mistakesLeft - 1;

        return {
          ...current,
          mistakesLeft,
          combo: 0,
          status: mistakesLeft <= 0 ? "lost" : current.status,
        };
      }

      const paintedKeys = [...current.paintedKeys, key];
      const nextProgress = current.currentBatchProgress + 1;
      const batchComplete = nextProgress >= batch.size;
      const isLastBatch =
        current.currentBatchIndex === current.runtime.batches.length - 1;
      const combo = current.combo + 1;
      let score = current.score + 16 + combo * 5;

      if (batchComplete) {
        score += 90;
      }

      return {
        ...current,
        paintedKeys,
        currentBatchIndex: batchComplete
          ? current.currentBatchIndex + 1
          : current.currentBatchIndex,
        currentBatchProgress: batchComplete ? 0 : nextProgress,
        score,
        combo,
        status: batchComplete && isLastBatch ? "won" : current.status,
      };
    });
  }

  function restartLevel() {
    startTransition(() => {
      setSession(createSession(session.levelIndex));
    });
  }

  function goToNextLevel() {
    startTransition(() => {
      const nextIndex = (session.levelIndex + 1) % LEVELS.length;
      setSession(createSession(nextIndex));
    });
  }

  async function continueWithReward() {
    if (session.rewardState.continueUsed || session.status !== "lost") {
      return;
    }

    const result = await requestRewardedAd("continue");

    if (!result.granted) {
      return;
    }

    setSession((current) => ({
      ...current,
      status: "playing",
      mistakesLeft: 1,
      combo: 0,
      rewardState: {
        ...current.rewardState,
        continueUsed: true,
      },
    }));
  }

  async function unlockHint() {
    if (session.rewardState.unlockUsed || session.status !== "playing") {
      return;
    }

    const result = await requestRewardedAd("unlock");

    if (!result.granted) {
      return;
    }

    setSession((current) => ({
      ...current,
      rewardState: {
        ...current.rewardState,
        unlockUsed: true,
      },
    }));
  }

  const paintedCounts = buildPaintedCounts(session.runtime, session.paintedKeys);
  const paintedCells = session.paintedKeys.length;
  const progress = paintedCells / session.runtime.totalPaintableCells;
  const remainingInBatch = currentBatch
    ? currentBatch.size - session.currentBatchProgress
    : 0;

  return {
    session,
    currentBatch,
    isPending,
    paintedCounts,
    progress,
    paintedCells,
    remainingInBatch,
    paintCell,
    restartLevel,
    goToNextLevel,
    continueWithReward,
    unlockHint,
  };
}
