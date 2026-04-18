import type {
  ArtCell,
  ColorBatch,
  ColorId,
  LevelDefinition,
  PaintedCounts,
  RuntimeLevel,
} from "./types";

export const COLOR_META: Record<
  ColorId,
  {
    label: string;
    fill: string;
    glow: string;
    soft: string;
  }
> = {
  sun: {
    label: "Sun",
    fill: "#ffb424",
    glow: "#ffe08a",
    soft: "rgba(255, 180, 36, 0.22)",
  },
  ruby: {
    label: "Ruby",
    fill: "#ff5f78",
    glow: "#ffb3bf",
    soft: "rgba(255, 95, 120, 0.22)",
  },
  cream: {
    label: "Pearl",
    fill: "#f5f1e8",
    glow: "#ffffff",
    soft: "rgba(255, 255, 255, 0.2)",
  },
  ocean: {
    label: "Ocean",
    fill: "#53cfff",
    glow: "#9ce9ff",
    soft: "rgba(83, 207, 255, 0.22)",
  },
  indigo: {
    label: "Indigo",
    fill: "#4355dd",
    glow: "#9aa7ff",
    soft: "rgba(67, 85, 221, 0.22)",
  },
  leaf: {
    label: "Leaf",
    fill: "#54c96f",
    glow: "#a4ebb5",
    soft: "rgba(84, 201, 111, 0.22)",
  },
  cocoa: {
    label: "Cocoa",
    fill: "#9f6a36",
    glow: "#d5ac7c",
    soft: "rgba(159, 106, 54, 0.22)",
  },
};

const CHAR_TO_COLOR: Record<string, ColorId | null> = {
  ".": null,
  S: "sun",
  R: "ruby",
  C: "cream",
  O: "ocean",
  I: "indigo",
  L: "leaf",
  B: "cocoa",
};

export const LEVELS: LevelDefinition[] = [
  {
    id: "party-cake",
    name: "Party Cake",
    subtitle: "Match the current jewel color to the correct cake pixels.",
    board: [
      "....RRRR....",
      "...RCCCCR...",
      "..RSSSSSSR..",
      "..SSSSSSSS..",
      ".BBBBBBBBBB.",
      ".BSSSSSSSSB.",
      ".BSCCCCCCSB.",
      ".BSSSSSSSSB.",
      ".BBBBBBBBBB.",
      "...BBBBBB...",
    ],
    colorSequence: ["ruby", "cream", "sun", "cocoa"],
    batchSize: 7,
    lives: 3,
  },
  {
    id: "bubble-whale",
    name: "Bubble Whale",
    subtitle: "Place ocean and pearl jewels onto the whale one batch at a time.",
    board: [
      "....OO......",
      "...OOOO.....",
      "..OOIIOO....",
      ".OOIIIIIO...",
      "OOIIIIIIIO..",
      "OOIIIIIIIIO.",
      "OOIICCCIIO..",
      ".OOCCCCCIO..",
      "..OCCCCOO...",
      "...OOOO.....",
    ],
    colorSequence: ["ocean", "cream", "indigo"],
    batchSize: 6,
    lives: 3,
  },
];

export function createEmptyCounts(): PaintedCounts {
  return {
    sun: 0,
    ruby: 0,
    cream: 0,
    ocean: 0,
    indigo: 0,
    leaf: 0,
    cocoa: 0,
  };
}

export function buildRuntimeLevel(level: LevelDefinition): RuntimeLevel {
  const cellsByColor: Record<ColorId, ArtCell[]> = {
    sun: [],
    ruby: [],
    cream: [],
    ocean: [],
    indigo: [],
    leaf: [],
    cocoa: [],
  };
  const cellColors = level.board.map((line, row) =>
    line.split("").map((char, col) => {
      const color = CHAR_TO_COLOR[char];

      if (color) {
        cellsByColor[color].push({ row, col });
      }

      return color;
    }),
  );

  const targetCounts = createEmptyCounts();

  (Object.keys(cellsByColor) as ColorId[]).forEach((color) => {
    targetCounts[color] = cellsByColor[color].length;
  });

  return {
    level,
    cellColors,
    targetCounts,
    cellsByColor,
    batches: buildBatches(level, targetCounts),
    totalPaintableCells: Object.values(targetCounts).reduce(
      (total, count) => total + count,
      0,
    ),
    width: level.board[0]?.length ?? 0,
    height: level.board.length,
  };
}

export function buildPaintedCounts(
  runtime: RuntimeLevel,
  paintedKeys: string[],
): PaintedCounts {
  const counts = createEmptyCounts();

  paintedKeys.forEach((key) => {
    const [rowText, colText] = key.split("-");
    const row = Number(rowText);
    const col = Number(colText);
    const color = runtime.cellColors[row]?.[col];

    if (color) {
      counts[color] += 1;
    }
  });

  return counts;
}

function buildBatches(
  level: LevelDefinition,
  targetCounts: PaintedCounts,
): ColorBatch[] {
  const batches: ColorBatch[] = [];

  level.colorSequence.forEach((color) => {
    let remaining = targetCounts[color];
    let index = 0;

    while (remaining > 0) {
      const size = Math.min(remaining, level.batchSize);

      batches.push({
        key: `${color}-${index}`,
        color,
        size,
      });

      remaining -= size;
      index += 1;
    }
  });

  return batches;
}
