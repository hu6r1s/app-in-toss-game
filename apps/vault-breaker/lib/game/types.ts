export type GameMode = "normal" | "daily";
export type Screen = "home" | "daily" | "lab" | "play";
export type UpgradeKey = "overtime" | "firewall" | "lens";

export interface UpgradeLevels {
  overtime: number;
  firewall: number;
  lens: number;
}

export interface DailyProgress {
  date: string;
  completed: boolean;
  bestTimeLeft: number | null;
}

export interface PlayerProfile {
  coins: number;
  bestStage: number;
  streak: number;
  totalClears: number;
  lastPlayedDate: string | null;
  upgrades: UpgradeLevels;
  daily: DailyProgress | null;
}

export interface CipherPuzzle {
  id: string;
  mode: GameMode;
  stage: number;
  vaultName: string;
  interceptedCode: string;
  answer: string;
  clues: string[];
  reward: number;
  timeLimit: number;
  difficultyLabel: string;
}

export interface RunState {
  mode: GameMode;
  stage: number;
  score: number;
  timeLeft: number;
  attemptsLeft: number;
  input: string;
  puzzle: CipherPuzzle;
  status: "playing" | "cleared" | "failed";
  continueUsed: boolean;
  doubleUsed: boolean;
  earnedCoins: number;
}

export interface UpgradeDefinition {
  key: UpgradeKey;
  name: string;
  tagline: string;
  description: string;
  baseCost: number;
  maxLevel: number;
}
