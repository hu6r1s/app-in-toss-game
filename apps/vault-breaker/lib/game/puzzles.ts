import type { CipherPuzzle, GameMode, UpgradeLevels } from "@/lib/game/types";

const VAULT_NAMES = [
  "Neon Treasury",
  "Midnight Reserve",
  "Crimson Ledger",
  "Aegis Archive",
  "Quantum Locker",
  "Silent Citadel",
];

const SHUFFLES = [
  {
    order: [1, 2, 3, 0],
    clue: "Rotate the transformed code left once.",
  },
  {
    order: [3, 0, 1, 2],
    clue: "Rotate the transformed code right once.",
  },
  {
    order: [1, 3, 0, 2],
    clue: "Reorder the transformed code as positions 2-4-1-3.",
  },
];

type Operation = {
  key: string;
  clue: string;
  apply: (digits: number[]) => number[];
};

function hashSeed(input: string) {
  let hash = 2166136261;

  for (const char of input) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function createRng(seed: number) {
  let state = seed || 1;

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function pick<T>(rng: () => number, values: readonly T[]) {
  return values[Math.floor(rng() * values.length)] ?? values[0];
}

function mod10(value: number) {
  return ((value % 10) + 10) % 10;
}

function buildBaseCode(rng: () => number) {
  const digits = Array.from({ length: 4 }, () => Math.floor(rng() * 10));

  if (digits.every((digit) => digit === digits[0])) {
    digits[3] = mod10(digits[3] + 4);
  }

  return digits.join("");
}

function buildOperations(rng: () => number, mode: GameMode, stage: number): Operation[] {
  const shiftAmount = Math.floor(rng() * 3) + 1;
  const signedShift = rng() > 0.5 ? shiftAmount : -shiftAmount;
  const shuffle = pick(rng, SHUFFLES);
  const count = mode === "daily" ? 3 : stage <= 2 ? 1 : stage <= 5 ? 2 : 3;

  const pool: Operation[] = [
    {
      key: "shift",
      clue:
        signedShift > 0
          ? `Move every digit +${signedShift} with wraparound.`
          : `Move every digit ${signedShift} with wraparound.`,
      apply: (digits) => digits.map((digit) => mod10(digit + signedShift)),
    },
    {
      key: "reverse",
      clue: "Read the transformed code backwards.",
      apply: (digits) => [...digits].reverse(),
    },
    {
      key: "mirror",
      clue: "Mirror every digit against 9.",
      apply: (digits) => digits.map((digit) => 9 - digit),
    },
    {
      key: "shuffle",
      clue: shuffle.clue,
      apply: (digits) => shuffle.order.map((index) => digits[index] ?? 0),
    },
  ];

  const available = [...pool];
  const operations: Operation[] = [];

  while (operations.length < count && available.length > 0) {
    const index = Math.floor(rng() * available.length);
    const [selected] = available.splice(index, 1);

    if (selected) {
      operations.push(selected);
    }
  }

  return operations;
}

function buildDifficultyLabel(mode: GameMode, stage: number, clueCount: number) {
  if (mode === "daily") {
    return `Daily special with ${clueCount} chained transforms.`;
  }

  if (stage <= 2) {
    return "Warm-up vault. Learn the pattern fast and move.";
  }

  if (stage <= 5) {
    return "Mid-tier vault. Two transforms can fake you out.";
  }

  return "High-pressure vault. Three transforms, short clock.";
}

function buildPuzzle(seedKey: string, mode: GameMode, stage: number, upgrades: UpgradeLevels) {
  const rng = createRng(hashSeed(seedKey));
  const interceptedCode = buildBaseCode(rng);
  const operations = buildOperations(rng, mode, stage);
  let digits = interceptedCode.split("").map(Number);

  for (const operation of operations) {
    digits = operation.apply(digits);
  }

  const reward = mode === "daily" ? 320 : 70 + stage * 24;
  const baseTime = mode === "daily" ? 32 : Math.max(18, 30 - Math.min(stage * 2, 12));

  return {
    id: seedKey,
    mode,
    stage,
    vaultName: pick(rng, VAULT_NAMES),
    interceptedCode,
    answer: digits.join(""),
    clues: operations.map((operation) => operation.clue),
    reward,
    timeLimit: baseTime + upgrades.overtime * 2,
    difficultyLabel: buildDifficultyLabel(mode, stage, operations.length),
  } satisfies CipherPuzzle;
}

export function buildNormalPuzzle(stage: number, upgrades: UpgradeLevels) {
  return buildPuzzle(`normal-${stage}`, "normal", stage, upgrades);
}

export function buildDailyPuzzle(dateKey: string, upgrades: UpgradeLevels) {
  return buildPuzzle(`daily-${dateKey}`, "daily", 6, upgrades);
}

export function buildLensPreview(answer: string, lensLevel: number) {
  return answer
    .split("")
    .map((digit, index) => (index < lensLevel ? digit : "_"))
    .join(" ");
}
