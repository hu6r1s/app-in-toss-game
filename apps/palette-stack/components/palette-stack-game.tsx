"use client";

import { PixelArtBoard } from "@/components/pixel-art-board";
import { COLOR_META } from "@/lib/game/levels";
import { usePaletteStackGame } from "@/lib/game/use-palette-stack-game";
import type { ColorId } from "@/lib/game/types";

const RACK_SLOT_COUNT = 24;

export function PaletteStackGame() {
  const {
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
  } = usePaletteStackGame();

  const activeColor = currentBatch?.color ?? null;
  const activeMeta = activeColor ? COLOR_META[activeColor] : null;
  const paletteColors = (Object.keys(session.runtime.targetCounts) as ColorId[]).filter(
    (color) => session.runtime.targetCounts[color] > 0,
  );
  const canContinue = session.status === "lost" && !session.rewardState.continueUsed;
  const canUnlock = session.status === "playing" && !session.rewardState.unlockUsed;

  return (
    <main
      className="mx-auto flex min-h-[100svh] w-full max-w-[430px] flex-col gap-4 px-4 pb-6"
      style={{
        paddingTop: "max(env(safe-area-inset-top), 16px)",
        paddingBottom: "max(env(safe-area-inset-bottom), 24px)",
      }}
    >
      <section className="rounded-[30px] bg-[rgba(255,248,238,0.88)] p-5 text-[#1f2431] shadow-[0_20px_50px_rgba(35,28,19,0.14)]">
        <div className="flex items-center justify-between text-sm">
          <span className="rounded-full bg-[#fff1dd] px-3 py-1 font-semibold tracking-[0.18em] uppercase text-[11px] text-[#b56e2a]">
            Apps In Toss MVP
          </span>
          <span className="rounded-full bg-white px-3 py-1 font-semibold text-[#5b6375]">
            {session.runtime.level.name}
          </span>
        </div>

        <div className="mt-4">
          <h1 className="text-[30px] font-black tracking-[-0.04em] text-[#ff7d26]">
            Pixel Gem Match
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#626d80]">
            Tap the pixels that match the current jewel color. The picture is
            fixed first, and the fun comes from clearing one color batch at a
            time without wasting lives.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-3">
          <StatCard label="Stage" value={session.runtime.level.name} compact />
          <StatCard label="Score" value={session.score.toString()} />
          <StatCard label="Lives" value={"●".repeat(session.mistakesLeft)} />
          <StatCard label="Fill" value={`${Math.round(progress * 100)}%`} />
        </div>
      </section>

      <section className="rounded-[32px] bg-[rgba(255,255,255,0.78)] p-4 shadow-[0_18px_44px_rgba(40,47,77,0.12)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8b93a5]">
              Current Batch
            </p>
            <h2 className="mt-1 text-xl font-black text-[#20273a]">
              {activeMeta ? activeMeta.label : "Completed"}
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#6d788c]">
              {activeMeta
                ? `Find ${remainingInBatch} more ${activeMeta.label.toLowerCase()} pixels in the image.`
                : "Every required pixel is painted."}
            </p>
          </div>

          {activeMeta ? (
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] border"
              style={{
                background: `radial-gradient(circle at 30% 28%, ${activeMeta.glow}, ${activeMeta.fill} 70%)`,
                borderColor: activeMeta.fill,
                boxShadow: `0 14px 30px ${activeMeta.soft}`,
              }}
            >
              <div className="h-7 w-7 rounded-full border border-white/70 bg-white/18" />
            </div>
          ) : null}
        </div>

        <div className="mt-4">
          <PixelArtBoard
            runtime={session.runtime}
            paintedKeys={session.paintedKeys}
            activeColor={activeColor}
            hintsUnlocked={session.rewardState.unlockUsed}
            onPaintCell={paintCell}
          />
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2">
          {paletteColors.map((color) => {
            const meta = COLOR_META[color];
            const painted = paintedCounts[color];
            const target = session.runtime.targetCounts[color];
            const ratio = target === 0 ? 0 : painted / target;

            return (
              <div
                key={color}
                className="rounded-[20px] border border-white/75 bg-white/70 p-2"
              >
                <div
                  className="h-8 rounded-2xl"
                  style={{
                    background: `linear-gradient(180deg, ${meta.glow}, ${meta.fill})`,
                    boxShadow: `0 10px 18px ${meta.soft}`,
                  }}
                />
                <p className="mt-2 text-[11px] font-bold text-[#243047]">{meta.label}</p>
                <p className="text-[10px] text-[#7d8698]">
                  {painted}/{target}
                </p>
                <div className="mt-2 h-1.5 rounded-full bg-[#eef1f7]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${ratio * 100}%`,
                      backgroundColor: meta.fill,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-[34px] bg-[linear-gradient(180deg,#fff0e3,#ffe4ce)] p-4 shadow-[0_18px_40px_rgba(255,136,53,0.18)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#bc6b31]">
              Jewel Rack
            </p>
            <p className="mt-1 text-sm text-[#8d5d38]">
              Fill the rack by painting the right color on the board.
            </p>
          </div>
          <div className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-[#6c4a2c]">
            {currentBatch
              ? `${session.currentBatchProgress} / ${currentBatch.size}`
              : "All done"}
          </div>
        </div>

        <div className="mt-4 rounded-[28px] border border-white/70 bg-[#fff8f2] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.42)]">
          <div className="grid grid-cols-12 gap-2">
            {Array.from({ length: RACK_SLOT_COUNT }).map((_, index) => {
              const isTargetSlot = index < (currentBatch?.size ?? 0);
              const isFilled = index < session.currentBatchProgress;

              return (
                <div
                  key={`rack-${index}`}
                  className="h-10 rounded-[14px] border"
                  style={{
                    background:
                      isFilled && activeMeta
                        ? `radial-gradient(circle at 30% 28%, ${activeMeta.glow}, ${activeMeta.fill} 72%)`
                        : isTargetSlot
                          ? "linear-gradient(180deg, #fffaf4, #ffe8d5)"
                          : "linear-gradient(180deg, #ffe7d1, #ffd6b4)",
                    borderColor:
                      isTargetSlot && activeMeta
                        ? activeMeta.fill
                        : "rgba(236, 153, 83, 0.35)",
                    boxShadow:
                      isFilled && activeMeta
                        ? `0 8px 16px ${activeMeta.soft}`
                        : "inset 0 1px 0 rgba(255,255,255,0.56)",
                  }}
                />
              );
            })}
          </div>

          <div className="mt-4 rounded-[24px] border-2 border-dashed border-[#efb48a] bg-[#fff2e7] p-4">
            <button
              type="button"
              onClick={unlockHint}
              disabled={!canUnlock}
              className="mx-auto block rounded-[20px] bg-[linear-gradient(180deg,#7dff2f,#37cb18)] px-5 py-3 text-sm font-black text-[#17320c] shadow-[0_12px_24px_rgba(84,201,111,0.28)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {canUnlock ? "Watch Ad To Unlock Hint" : "Hint Already Unlocked"}
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={restartLevel}
          className="rounded-[24px] bg-[rgba(23,33,48,0.92)] px-4 py-4 text-sm font-bold text-white shadow-[0_12px_24px_rgba(0,0,0,0.14)]"
        >
          {isPending ? "Resetting..." : "Restart Level"}
        </button>

        <div className="rounded-[24px] bg-[rgba(255,255,255,0.76)] px-4 py-4 text-sm font-semibold leading-6 text-[#647085] shadow-[0_12px_24px_rgba(0,0,0,0.08)]">
          {paintedCells} / {session.runtime.totalPaintableCells} pixels painted
        </div>
      </section>

      <section className="rounded-[28px] border border-dashed border-white/30 bg-[rgba(255,255,255,0.55)] p-4 text-sm leading-6 text-[#667287]">
        Rewarded ad SDK is still a placeholder. The current MVP only wires the
        flow for `continue` after failure and `unlock` for a one-time hint.
      </section>

      {session.status !== "playing" ? (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-[rgba(12,17,28,0.36)] px-4 pb-4 backdrop-blur-sm">
          <div className="w-full max-w-[430px] rounded-[32px] bg-[rgba(255,249,241,0.98)] p-5 shadow-[0_26px_70px_rgba(0,0,0,0.24)]">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8b93a5]">
              {session.status === "won" ? "Stage Clear" : "Out Of Lives"}
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-[#1f2431]">
              {session.status === "won"
                ? "Pixel art completed."
                : "Need one more life to finish?"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#687588]">
              {session.status === "won"
                ? "This version keeps the session short by focusing on a single picture and a color-by-color rack loop."
                : "A rewarded ad can restore one life so the player can keep finishing the current artwork."}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={session.status === "won" ? goToNextLevel : restartLevel}
                className="rounded-[22px] bg-[#1d2938] px-4 py-4 text-sm font-black text-white"
              >
                {session.status === "won" ? "Next Level" : "Start Over"}
              </button>

              <button
                type="button"
                onClick={session.status === "won" ? restartLevel : continueWithReward}
                disabled={session.status === "lost" && !canContinue}
                className="rounded-[22px] bg-[linear-gradient(180deg,#ffd44d,#ff9f24)] px-4 py-4 text-sm font-black text-[#4d2b00] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {session.status === "won"
                  ? "Replay Level"
                  : canContinue
                    ? "Watch Ad For +1 Life"
                    : "Continue Used"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function StatCard({
  label,
  value,
  compact = false,
}: {
  label: string;
  value: string;
  compact?: boolean;
}) {
  return (
    <div className="rounded-[22px] bg-white/80 px-3 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8b93a5]">
        {label}
      </p>
      <p
        className={`mt-2 font-black tracking-[-0.04em] text-[#20273a] ${
          compact ? "text-sm leading-5" : "text-xl"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
