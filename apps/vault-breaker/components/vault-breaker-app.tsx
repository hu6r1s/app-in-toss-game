"use client";

import { useDeferredValue } from "react";
import { useVaultBreaker } from "@/lib/game/use-vault-breaker";

export function VaultBreakerApp() {
  const {
    hydrated,
    isPending,
    profile,
    screen,
    run,
    dailyPreview,
    upgradeDefinitions,
    lensPreview,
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
  } = useVaultBreaker();
  const deferredCoins = useDeferredValue(profile.coins);

  if (!hydrated) {
    return (
      <main className="mx-auto flex min-h-[100svh] w-full max-w-[440px] items-center px-4">
        <section className="w-full rounded-[32px] border border-[rgba(139,255,228,0.16)] bg-[rgba(5,15,26,0.88)] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#78cdbc]">
            Vault Breaker
          </p>
          <h1 className="mt-3 text-[30px] font-black tracking-[-0.05em] text-white">
            Decrypting the control room...
          </h1>
        </section>
      </main>
    );
  }

  return (
    <main
      className="mx-auto flex min-h-[100svh] w-full max-w-[440px] flex-col px-4 pb-6"
      style={{
        paddingTop: "max(env(safe-area-inset-top), 18px)",
        paddingBottom: "max(env(safe-area-inset-bottom), 24px)",
      }}
    >
      <header className="rounded-[28px] border border-[rgba(139,255,228,0.14)] bg-[rgba(5,15,26,0.7)] p-4 shadow-[0_18px_50px_rgba(0,0,0,0.25)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#74d6c0]">
              Crypto Sprint
            </p>
            <h1 className="mt-1 text-[28px] font-black tracking-[-0.05em] text-white">
              Vault Breaker
            </h1>
          </div>

          <div className="flex gap-2">
            <MetricPill label="Coins" value={deferredCoins.toLocaleString()} accent="mint" />
            <MetricPill label="Streak" value={`${profile.streak}d`} accent="gold" />
          </div>
        </div>
      </header>

      <div className="mt-4 flex-1">
        {screen === "home" ? (
          <HomeScreen
            profile={profile}
            dailyPreview={dailyPreview}
            isPending={isPending}
            onStart={startNormalRun}
            onOpenDaily={openDailyHub}
            onOpenLab={openLab}
          />
        ) : null}

        {screen === "daily" ? (
          <DailyScreen
            profile={profile}
            dailyPreview={dailyPreview}
            onBack={openHome}
            onStart={startDailyRun}
          />
        ) : null}

        {screen === "lab" ? (
          <LabScreen
            profile={profile}
            upgradeDefinitions={upgradeDefinitions}
            onBack={openHome}
            onBuy={buyUpgrade}
          />
        ) : null}

        {screen === "play" && run ? (
          <PlayScreen
            profileCoins={deferredCoins}
            run={run}
            lensPreview={lensPreview}
            onLeave={leaveRun}
            onAppendDigit={appendDigit}
            onEraseDigit={eraseDigit}
            onClear={clearInput}
            onSubmit={submitInput}
            onRestart={restartRun}
            onAdvance={advanceRun}
            onContinue={continueRunWithReward}
            onDouble={doubleReward}
          />
        ) : null}
      </div>

      <nav className="mt-4 grid grid-cols-3 gap-2 rounded-[24px] border border-[rgba(139,255,228,0.12)] bg-[rgba(5,15,26,0.68)] p-2 backdrop-blur-xl">
        <NavButton active={screen === "home"} label="Home" onClick={openHome} />
        <NavButton active={screen === "daily"} label="Daily" onClick={openDailyHub} />
        <NavButton active={screen === "lab"} label="Lab" onClick={openLab} />
      </nav>
    </main>
  );
}

function HomeScreen({
  profile,
  dailyPreview,
  isPending,
  onStart,
  onOpenDaily,
  onOpenLab,
}: {
  profile: ReturnType<typeof useVaultBreaker>["profile"];
  dailyPreview: ReturnType<typeof useVaultBreaker>["dailyPreview"];
  isPending: boolean;
  onStart: () => void;
  onOpenDaily: () => void;
  onOpenLab: () => void;
}) {
  return (
    <section className="space-y-4">
      <div className="overflow-hidden rounded-[34px] border border-[rgba(139,255,228,0.16)] bg-[linear-gradient(135deg,rgba(8,24,38,0.94),rgba(16,51,73,0.88))] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
        <div className="flex items-start justify-between gap-4">
          <div className="max-w-[65%]">
            <p className="rounded-full border border-[rgba(139,255,228,0.18)] bg-[rgba(8,25,38,0.48)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#7be0cb]">
              Fast Session
            </p>
            <h2 className="mt-4 text-[34px] font-black tracking-[-0.06em] text-white">
              Crack the vault in under 30 seconds.
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#a9c3cb]">
              Decode intercepted digits, chain short clears, and decide when a rewarded continue is worth spending.
            </p>
          </div>

          <div className="relative h-[132px] w-[132px] shrink-0">
            <div className="absolute inset-0 rounded-full border border-[rgba(139,255,228,0.16)] bg-[radial-gradient(circle,rgba(34,211,182,0.28),rgba(34,211,182,0)_70%)] animate-[vault-pulse_6s_ease-in-out_infinite]" />
            <div className="absolute inset-[18px] rounded-[30px] border border-[rgba(255,200,87,0.28)] bg-[linear-gradient(180deg,rgba(7,20,34,0.9),rgba(8,30,44,0.84))] shadow-[0_18px_45px_rgba(0,0,0,0.24)] animate-[drift_5.6s_ease-in-out_infinite]" />
            <div className="absolute inset-[42px] rounded-full border border-[rgba(255,200,87,0.45)] bg-[radial-gradient(circle,rgba(255,200,87,0.82),rgba(255,200,87,0.12))]" />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <MetricCard label="Best Stage" value={profile.bestStage.toString()} />
          <MetricCard label="Clears" value={profile.totalClears.toString()} />
          <MetricCard label="Coins" value={profile.coins.toLocaleString()} />
        </div>

        <button
          type="button"
          onClick={onStart}
          className="mt-5 w-full rounded-[24px] bg-[linear-gradient(135deg,#24d4b7,#1e9fff)] px-5 py-4 text-sm font-black uppercase tracking-[0.18em] text-[#042032] shadow-[0_18px_40px_rgba(34,211,182,0.28)]"
        >
          {isPending ? "Opening..." : "Start Normal Run"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="rounded-[28px] border border-[rgba(255,200,87,0.16)] bg-[rgba(15,24,34,0.78)] p-4 shadow-[0_18px_48px_rgba(0,0,0,0.24)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#ffd67e]">
            Daily Challenge
          </p>
          <h3 className="mt-3 text-xl font-black tracking-[-0.04em] text-white">
            {dailyPreview.puzzle.vaultName}
          </h3>
          <p className="mt-2 text-sm leading-6 text-[#b2bcc7]">
            {dailyPreview.summary}
          </p>
          <div className="mt-4 flex items-center justify-between text-sm text-[#d7e5e8]">
            <span>{dailyPreview.rewardText}</span>
            <span>{dailyPreview.statusText}</span>
          </div>
          <button
            type="button"
            onClick={onOpenDaily}
            className="mt-4 w-full rounded-[20px] border border-[rgba(255,200,87,0.28)] bg-[rgba(255,200,87,0.08)] px-4 py-3 text-sm font-bold text-[#ffe19a]"
          >
            Open Daily Vault
          </button>
        </section>

        <section className="rounded-[28px] border border-[rgba(139,255,228,0.16)] bg-[rgba(8,20,34,0.78)] p-4 shadow-[0_18px_48px_rgba(0,0,0,0.24)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#79e2cb]">
            Research Lab
          </p>
          <h3 className="mt-3 text-xl font-black tracking-[-0.04em] text-white">
            Upgrade your decoder stack
          </h3>
          <p className="mt-2 text-sm leading-6 text-[#b2bcc7]">
            Buy extra time, add firewall charges, or reveal answer digits before the timer starts.
          </p>
          <button
            type="button"
            onClick={onOpenLab}
            className="mt-4 w-full rounded-[20px] border border-[rgba(139,255,228,0.28)] bg-[rgba(34,211,182,0.08)] px-4 py-3 text-sm font-bold text-[#b0fff1]"
          >
            Enter Lab
          </button>
        </section>
      </div>
    </section>
  );
}

function DailyScreen({
  profile,
  dailyPreview,
  onBack,
  onStart,
}: {
  profile: ReturnType<typeof useVaultBreaker>["profile"];
  dailyPreview: ReturnType<typeof useVaultBreaker>["dailyPreview"];
  onBack: () => void;
  onStart: () => void;
}) {
  return (
    <section className="space-y-4">
      <section className="rounded-[32px] border border-[rgba(255,200,87,0.2)] bg-[linear-gradient(180deg,rgba(33,24,11,0.82),rgba(14,18,26,0.9))] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#ffd67e]">
          Daily Black Vault
        </p>
        <h2 className="mt-3 text-[32px] font-black tracking-[-0.06em] text-white">
          {dailyPreview.puzzle.vaultName}
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#d2c2a3]">
          Same puzzle for the whole day. First clear gets the full reward, repeats are just for a cleaner finish.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <MetricCard label="Reward" value={dailyPreview.rewardText} tone="gold" />
          <MetricCard label="Status" value={dailyPreview.statusText} tone="mint" />
          <MetricCard label="Best Time" value={dailyPreview.bestTimeText} tone="mint" />
          <MetricCard label="Streak" value={`${profile.streak}d`} tone="gold" />
        </div>

        <div className="mt-5 rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#f5d38e]">
            Briefing
          </p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-[#ece3cd]">
            <li>Captured signal is 4 digits long.</li>
            <li>Today&apos;s vault uses {dailyPreview.puzzle.clues.length} transformations.</li>
            <li>Reward flow uses a placeholder ad response for now.</li>
          </ul>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-[22px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] px-4 py-4 text-sm font-bold text-[#d2dbe4]"
          >
            Back Home
          </button>
          <button
            type="button"
            onClick={onStart}
            className="rounded-[22px] bg-[linear-gradient(135deg,#ffd166,#ff8b38)] px-4 py-4 text-sm font-black uppercase tracking-[0.16em] text-[#341a00] shadow-[0_16px_35px_rgba(255,200,87,0.24)]"
          >
            Start Daily
          </button>
        </div>
      </section>
    </section>
  );
}

function LabScreen({
  profile,
  upgradeDefinitions,
  onBack,
  onBuy,
}: {
  profile: ReturnType<typeof useVaultBreaker>["profile"];
  upgradeDefinitions: ReturnType<typeof useVaultBreaker>["upgradeDefinitions"];
  onBack: () => void;
  onBuy: (key: "overtime" | "firewall" | "lens") => void;
}) {
  return (
    <section className="space-y-4">
      <section className="rounded-[32px] border border-[rgba(139,255,228,0.16)] bg-[rgba(5,15,26,0.76)] p-5 shadow-[0_22px_55px_rgba(0,0,0,0.28)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#79e2cb]">
              Decoder Lab
            </p>
            <h2 className="mt-2 text-[30px] font-black tracking-[-0.05em] text-white">
              Tune the run before you ship it.
            </h2>
          </div>
          <MetricPill label="Coins" value={profile.coins.toLocaleString()} accent="mint" />
        </div>
      </section>

      {upgradeDefinitions.map((upgrade) => (
        <section
          key={upgrade.key}
          className="rounded-[28px] border bg-[rgba(7,20,33,0.8)] p-4 shadow-[0_18px_45px_rgba(0,0,0,0.24)]"
          style={{
            borderColor: upgrade.borderColor,
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: upgrade.titleColor }}>
                {upgrade.tagline}
              </p>
              <h3 className="mt-2 text-xl font-black tracking-[-0.04em] text-white">
                {upgrade.name}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#b7c2cc]">{upgrade.description}</p>
            </div>
            <div className="rounded-[20px] border border-white/10 bg-black/10 px-3 py-2 text-sm font-bold text-white">
              Lv. {profile.upgrades[upgrade.key]}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-[#dbe7ec]">
              {upgrade.maxed ? "Max level reached" : `Next cost: ${upgrade.cost.toLocaleString()} coins`}
            </p>
            <button
              type="button"
              onClick={() => onBuy(upgrade.key)}
              disabled={upgrade.maxed || upgrade.cost > profile.coins}
              className="rounded-[18px] px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-[#03111b] disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                background: upgrade.buttonBg,
              }}
            >
              {upgrade.maxed ? "Maxed" : "Upgrade"}
            </button>
          </div>
        </section>
      ))}

      <button
        type="button"
        onClick={onBack}
        className="w-full rounded-[22px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] px-4 py-4 text-sm font-bold text-[#d2dbe4]"
      >
        Back Home
      </button>
    </section>
  );
}

function PlayScreen({
  profileCoins,
  run,
  lensPreview,
  onLeave,
  onAppendDigit,
  onEraseDigit,
  onClear,
  onSubmit,
  onRestart,
  onAdvance,
  onContinue,
  onDouble,
}: {
  profileCoins: number;
  run: NonNullable<ReturnType<typeof useVaultBreaker>["run"]>;
  lensPreview: string;
  onLeave: () => void;
  onAppendDigit: (digit: string) => void;
  onEraseDigit: () => void;
  onClear: () => void;
  onSubmit: () => void;
  onRestart: () => void;
  onAdvance: () => void;
  onContinue: () => Promise<void>;
  onDouble: () => Promise<void>;
}) {
  const isPlaying = run.status === "playing";

  return (
    <section className="relative space-y-4">
      <section className="rounded-[32px] border border-[rgba(139,255,228,0.16)] bg-[rgba(5,15,26,0.74)] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#79e2cb]">
              {run.mode === "daily" ? "Daily Run" : `Stage ${run.stage}`}
            </p>
            <h2 className="mt-2 text-[30px] font-black tracking-[-0.05em] text-white">
              {run.puzzle.vaultName}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#adc3ca]">
              {run.puzzle.difficultyLabel}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.22em] text-[#7caeb7]">Run Score</p>
            <p className="mt-2 text-2xl font-black tracking-[-0.05em] text-white">
              {run.score.toLocaleString()}
            </p>
            <p className="mt-2 text-xs text-[#8fb8b1]">{profileCoins.toLocaleString()} coins banked</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <MetricCard label="Timer" value={`${run.timeLeft}s`} tone="mint" />
          <MetricCard label="Tries" value={run.attemptsLeft.toString()} tone="gold" />
          <MetricCard label="Reward" value={`${run.puzzle.reward}`} tone="mint" />
        </div>

        <div className="mt-5 rounded-[28px] border border-[rgba(139,255,228,0.12)] bg-[linear-gradient(180deg,rgba(7,22,36,0.84),rgba(10,28,43,0.96))] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7ce2cf]">
            Captured Signal
          </p>
          <div className="mt-3 rounded-[22px] border border-[rgba(255,255,255,0.06)] bg-black/20 px-4 py-5 text-center">
            <p className="font-mono text-[34px] font-black tracking-[0.35em] text-[#e9fff9]">
              {run.puzzle.interceptedCode}
            </p>
          </div>

          <div className="mt-4 rounded-[22px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9ed9ce]">
              Lens Preview
            </p>
            <p className="mt-2 font-mono text-xl font-bold tracking-[0.38em] text-white">
              {lensPreview}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-[30px] border border-[rgba(255,255,255,0.06)] bg-[rgba(7,20,33,0.78)] p-4 shadow-[0_18px_50px_rgba(0,0,0,0.24)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8fd4c5]">
          Cipher Rules
        </p>
        <div className="mt-3 space-y-3">
          {run.puzzle.clues.map((clue) => (
            <div
              key={clue}
              className="rounded-[20px] border border-[rgba(139,255,228,0.08)] bg-[rgba(255,255,255,0.03)] px-4 py-3 text-sm leading-6 text-[#e7f2f3]"
            >
              {clue}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[30px] border border-[rgba(255,255,255,0.06)] bg-[rgba(7,20,33,0.84)] p-4 shadow-[0_18px_50px_rgba(0,0,0,0.24)]">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8fd4c5]">
            Vault Input
          </p>
          <button
            type="button"
            onClick={onLeave}
            className="rounded-full border border-[rgba(255,255,255,0.08)] px-3 py-1 text-xs font-semibold text-[#c0d1d9]"
          >
            Exit Run
          </button>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={`slot-${index}`}
              className="rounded-[20px] border border-[rgba(139,255,228,0.12)] bg-[rgba(0,0,0,0.18)] px-3 py-4 text-center font-mono text-2xl font-black text-white"
            >
              {run.input[index] ?? "_"}
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
            <KeyButton
              key={digit}
              label={digit}
              onClick={() => onAppendDigit(digit)}
              disabled={!isPlaying || run.input.length >= 4}
            />
          ))}
          <KeyButton label="CLR" onClick={onClear} disabled={!isPlaying || run.input.length === 0} tone="soft" />
          <KeyButton label="0" onClick={() => onAppendDigit("0")} disabled={!isPlaying || run.input.length >= 4} />
          <KeyButton label="DEL" onClick={onEraseDigit} disabled={!isPlaying || run.input.length === 0} tone="soft" />
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={!isPlaying || run.input.length !== 4}
          className="mt-4 w-full rounded-[22px] bg-[linear-gradient(135deg,#24d4b7,#1e9fff)] px-4 py-4 text-sm font-black uppercase tracking-[0.16em] text-[#042032] shadow-[0_16px_36px_rgba(34,211,182,0.24)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Submit Vault Code
        </button>

        <p className="mt-3 text-center text-xs leading-5 text-[#7d97a1]">
          Rewarded flows are wired with a placeholder response so we can verify the loop before a real SDK lands.
        </p>
      </section>

      {run.status !== "playing" ? (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-[rgba(3,8,18,0.5)] px-4 pb-4 backdrop-blur-sm">
          <section className="w-full max-w-[440px] rounded-[34px] border border-[rgba(255,255,255,0.08)] bg-[rgba(6,17,28,0.96)] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.32)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#7ce2cf]">
              {run.status === "cleared" ? "Vault Opened" : "Lockdown Triggered"}
            </p>
            <h3 className="mt-3 text-[30px] font-black tracking-[-0.05em] text-white">
              {run.status === "cleared"
                ? "Clean decrypt. Keep the streak alive."
                : "You were one pattern short."}
            </h3>
            <p className="mt-3 text-sm leading-6 text-[#b6c5cb]">
              {run.status === "cleared"
                ? `You banked ${run.earnedCoins} coins from this vault.`
                : "Take the stage again or burn a rewarded continue for one more short burst."}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onRestart}
                className="rounded-[22px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] px-4 py-4 text-sm font-bold text-[#d1dde2]"
              >
                {run.status === "cleared" ? "Replay Stage" : "Retry"}
              </button>

              {run.status === "cleared" ? (
                <button
                  type="button"
                  onClick={onAdvance}
                  className="rounded-[22px] bg-[linear-gradient(135deg,#24d4b7,#1e9fff)] px-4 py-4 text-sm font-black uppercase tracking-[0.14em] text-[#042032]"
                >
                  {run.mode === "daily" ? "Finish Daily" : "Next Vault"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onContinue}
                  disabled={run.continueUsed}
                  className="rounded-[22px] bg-[linear-gradient(135deg,#ffd166,#ff8b38)] px-4 py-4 text-sm font-black uppercase tracking-[0.14em] text-[#341a00] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {run.continueUsed ? "Continue Used" : "Ad For +8s"}
                </button>
              )}
            </div>

            {run.status === "cleared" ? (
              <button
                type="button"
                onClick={onDouble}
                disabled={run.doubleUsed}
                className="mt-3 w-full rounded-[22px] border border-[rgba(255,200,87,0.22)] bg-[rgba(255,200,87,0.08)] px-4 py-4 text-sm font-bold text-[#ffe2a0] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {run.doubleUsed ? "Double Reward Claimed" : "Watch Ad To Double Coins"}
              </button>
            ) : null}
          </section>
        </div>
      ) : null}
    </section>
  );
}

function MetricPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: "mint" | "gold";
}) {
  const palette =
    accent === "mint"
      ? "border-[rgba(139,255,228,0.16)] bg-[rgba(34,211,182,0.08)] text-[#b8fff1]"
      : "border-[rgba(255,200,87,0.16)] bg-[rgba(255,200,87,0.08)] text-[#ffe7ad]";

  return (
    <div className={`rounded-[18px] border px-3 py-2 ${palette}`}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-70">{label}</p>
      <p className="mt-1 text-sm font-black">{value}</p>
    </div>
  );
}

function MetricCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "mint" | "gold";
}) {
  const tones = {
    default: "border-white/8 bg-white/5 text-white",
    mint: "border-[rgba(139,255,228,0.14)] bg-[rgba(34,211,182,0.06)] text-[#dbfff9]",
    gold: "border-[rgba(255,200,87,0.18)] bg-[rgba(255,200,87,0.06)] text-[#fff0c2]",
  };

  return (
    <div className={`rounded-[22px] border p-3 ${tones[tone]}`}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#88a1ac]">{label}</p>
      <p className="mt-2 text-lg font-black tracking-[-0.04em]">{value}</p>
    </div>
  );
}

function NavButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[18px] px-3 py-3 text-sm font-bold ${
        active
          ? "bg-[linear-gradient(135deg,#24d4b7,#1e9fff)] text-[#042032]"
          : "text-[#b8c8ce]"
      }`}
    >
      {label}
    </button>
  );
}

function KeyButton({
  label,
  onClick,
  disabled,
  tone = "primary",
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  tone?: "primary" | "soft";
}) {
  const styles =
    tone === "primary"
      ? "bg-[rgba(255,255,255,0.04)] text-white border-white/8"
      : "bg-[rgba(139,255,228,0.08)] text-[#b9fff1] border-[rgba(139,255,228,0.14)]";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-[22px] border px-4 py-4 text-lg font-black shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] disabled:cursor-not-allowed disabled:opacity-45 ${styles}`}
    >
      {label}
    </button>
  );
}
