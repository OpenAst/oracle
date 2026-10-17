export function computeROI(buyPrice, sellPrice) {
    if (!buyPrice || !sellPrice)
        return 0;
    return ((sellPrice - buyPrice) / buyPrice) * 100;
}
export function meetsMultiplier(buyPrice, currentPrice, multiplier) {
    if (!buyPrice || !currentPrice)
        return false;
    return currentPrice >= buyPrice * multiplier;
}
export default { computeROI, meetsMultiplier };
