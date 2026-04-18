export type RewardPlacement = "continue" | "unlock";

export interface RewardResult {
  ok: boolean;
  granted: boolean;
  placement: RewardPlacement;
  provider: "placeholder";
}

export async function requestRewardedAd(
  placement: RewardPlacement,
): Promise<RewardResult> {
  await new Promise((resolve) => {
    window.setTimeout(resolve, 420);
  });

  return {
    ok: true,
    granted: true,
    placement,
    provider: "placeholder",
  };
}
