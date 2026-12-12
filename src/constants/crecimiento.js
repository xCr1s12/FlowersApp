export function getGrowthFrameIndex(growthStage = 1) {
  if (!Number.isInteger(growthStage) || growthStage < 1 || growthStage > 8) {
    return 0;
  }

  return growthStage - 1;
}
