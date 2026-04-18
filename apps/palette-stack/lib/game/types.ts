export type ColorId =
  | "sun"
  | "ruby"
  | "cream"
  | "ocean"
  | "indigo"
  | "leaf"
  | "cocoa";

export interface ArtCell {
  row: number;
  col: number;
}

export interface ColorBatch {
  key: string;
  color: ColorId;
  size: number;
}

export interface LevelDefinition {
  id: string;
  name: string;
  subtitle: string;
  board: string[];
  colorSequence: ColorId[];
  batchSize: number;
  lives: number;
}

export interface RuntimeLevel {
  level: LevelDefinition;
  cellColors: (ColorId | null)[][];
  targetCounts: Record<ColorId, number>;
  cellsByColor: Record<ColorId, ArtCell[]>;
  batches: ColorBatch[];
  totalPaintableCells: number;
  width: number;
  height: number;
}

export type PaintedCounts = Record<ColorId, number>;

export type GameStatus = "playing" | "won" | "lost";

export interface RewardState {
  continueUsed: boolean;
  unlockUsed: boolean;
}

export interface GameSession {
  runtime: RuntimeLevel;
  levelIndex: number;
  paintedKeys: string[];
  currentBatchIndex: number;
  currentBatchProgress: number;
  score: number;
  combo: number;
  mistakesLeft: number;
  status: GameStatus;
  rewardState: RewardState;
}
