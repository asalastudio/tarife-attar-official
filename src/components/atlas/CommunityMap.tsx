import type { PortOfCall } from "@/sanity/lib/queries";

export function CommunityMap({ ports }: { ports: PortOfCall[] }) {
  const points = ports.filter(p => Number.isFinite(p.latitude) && Number.isFinite(p.longitude)
    && Math.abs(p.latitude) <= 90 && Math.abs(p.longitude) <= 180);
  return (
    <svg viewBox="0 0 1440 720" role="img" aria-label={`Customer destinations in ${points.length} locations`}
      className="w-full h-full bg-[#28251f]">
      <image href="/coastlines.svg" width="1440" height="720" opacity=".65"/>
      {points.map(({ city, country, latitude, longitude }, i) => (
        <circle key={i} cx={4*(longitude+180)} cy={4*(90-latitude)} r="5" fill="#ffebc7" stroke="#352814" strokeWidth="1.5">
          <title>{city}, {country}</title>
        </circle>
      ))}
    </svg>
  );
}
