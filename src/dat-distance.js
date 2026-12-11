export const DAT_TARGETS = { automatic: 710_000, manual: 810_000 };

export function formatDatDistance(metres) {
  const km = Math.floor(metres / 1000);
  const remainder = metres % 1000;
  if (!km) return `${remainder} m`;
  return remainder ? `${km} km ${remainder} m` : `${km} km`;
}
