export function computeROI(buyPrice: number, sellPrice: number): number {
  if (!buyPrice || !sellPrice) return 0;
  return ((sellPrice - buyPrice) / buyPrice) * 100;
}

export function meetsMultiplier(buyPrice: number, currentPrice: number, multiplier: number): boolean {
  if (!buyPrice || !currentPrice) return false;
  return currentPrice >= buyPrice * multiplier;
}

export default { computeROI, meetsMultiplier };
