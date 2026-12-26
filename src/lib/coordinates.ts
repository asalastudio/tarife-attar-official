/** Latitudes north and longitudes east are positive. Reject incomplete coordinates. */
export function parsePosition(label?: string) {
  const match = label?.trim().match(/^([0-9]+(?:\.[0-9]+)?)°?\s*([NS])\s*,?\s+([0-9]+(?:\.[0-9]+)?)°?\s*([EW])$/i);
  if (!match) return null;
  const lat = Number(match[1]) * (match[2].toUpperCase() === "S" ? -1 : 1);
  const lon = Number(match[3]) * (match[4].toUpperCase() === "W" ? -1 : 1);
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { lat, lon, x: (180 + lon) * 4, y: (90 - lat) * 4 };
}
