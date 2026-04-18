import { COLOR_META } from "@/lib/game/levels";
import type { ColorId, RuntimeLevel } from "@/lib/game/types";

interface PixelArtBoardProps {
  runtime: RuntimeLevel;
  paintedKeys: string[];
  activeColor: ColorId | null;
  hintsUnlocked: boolean;
  onPaintCell: (row: number, col: number) => void;
}

export function PixelArtBoard({
  runtime,
  paintedKeys,
  activeColor,
  hintsUnlocked,
  onPaintCell,
}: PixelArtBoardProps) {
  const paintedSet = new Set(paintedKeys);

  return (
    <div
      className="grid gap-1 rounded-[30px] bg-[#eef0fb] p-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.42)]"
      style={{ gridTemplateColumns: `repeat(${runtime.width}, minmax(0, 1fr))` }}
    >
      {runtime.cellColors.flatMap((line, row) =>
        line.map((color, col) => {
          const key = `${row}-${col}`;

          if (!color) {
            return <div key={key} className="aspect-square opacity-0" />;
          }

          const meta = COLOR_META[color];
          const isPainted = paintedSet.has(key);
          const isActive = activeColor === color;
          const isHinted = hintsUnlocked && isActive && !isPainted;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onPaintCell(row, col)}
              className="group aspect-square rounded-[9px] border transition duration-150"
              style={{
                background: isPainted
                  ? `radial-gradient(circle at 30% 28%, ${meta.glow}, ${meta.fill} 70%)`
                  : `linear-gradient(180deg, rgba(255,255,255,0.95), ${meta.soft})`,
                borderColor: isPainted
                  ? meta.fill
                  : isActive
                    ? meta.fill
                    : "rgba(210, 184, 160, 0.35)",
                boxShadow: isPainted
                  ? `0 8px 14px ${meta.soft}, inset 0 1px 0 rgba(255,255,255,0.45)`
                  : isHinted
                    ? `0 0 0 2px ${meta.fill}, 0 10px 18px ${meta.soft}`
                    : "inset 0 1px 0 rgba(255,255,255,0.45)",
                transform: isHinted ? "translateY(-1px)" : undefined,
              }}
            >
              {isPainted ? (
                <div className="mx-auto h-full w-full rounded-[7px] bg-[radial-gradient(circle_at_35%_32%,rgba(255,255,255,0.58),transparent_28%)]" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <div
                    className="h-3.5 w-3.5 rounded-full border border-white/75"
                    style={{
                      backgroundColor: meta.fill,
                      boxShadow: isActive ? `0 0 12px ${meta.soft}` : "none",
                      opacity: isActive ? 1 : 0.55,
                    }}
                  />
                </div>
              )}
            </button>
          );
        }),
      )}
    </div>
  );
}
