import Image from "next/image";
import { parsePosition } from "@/lib/coordinates";
import { destinationPhoto } from "@/lib/destination-photos";

export interface PlaceData {
  slug: string;
  name: string;
  coordinates?: string;
}

export function Place({ slug, name, coordinates }: PlaceData) {
  const position = parsePosition(coordinates);
  const photo = destinationPhoto(slug, coordinates);
  return (
    <figure className="place">
      {photo ? (
        <div className="travel-frame">
          <Image
            fill
            unoptimized
            loading="lazy"
            src={`/destinations/${slug}.jpg`}
            style={{ objectPosition: `50% ${photo.focus}%` }}
            alt={photo.alt}
          />
        </div>
      ) : position && (
        <svg viewBox={`${position.x-270} ${Math.max(0, Math.min(420,position.y-150))} 540 300`}
          className="place-chart" role="img" aria-label={`Location of ${name}`}>
          {[-1440, 0, 1440].map(x => (
            <image key={x} href="/coastlines.svg" x={x} width="1440" height="720" />
          ))}
          <g transform={`translate(${position.x} ${position.y})`}>
            <path d="M-270 0H270 M0 -300V300" stroke="#302414" strokeWidth=".7" opacity=".55"/>
            <circle r="11" fill="none" stroke="#3e2c1a"/>
            <circle r="5" fill="#402514" stroke="#fff9ed" strokeWidth="2"/>
          </g>
        </svg>
      )}
      <figcaption>
        <span className="place-name">{name}</span>
        {position && (
          <a href={`https://www.google.com/maps/search/?api=1&query=${position.lat}%2C${position.lon}`}
             target="_blank" rel="noopener noreferrer" aria-label={`Open ${name} in Maps, ${coordinates}`}>
            {coordinates} ↗
          </a>
        )}
        {photo && (
          <small>
            <a href={`https://commons.wikimedia.org/wiki/File:${photo.file}`}>Photo by {photo.author}</a>
            {" · "}
            {photo.license === "PD" ? "Public domain" : (
              <a rel="license" href={`https://creativecommons.org/licenses/${photo.license}/`}>
                CC {photo.license.toUpperCase().replace("/", " ")}
              </a>
            )}
            {" · Cropped and toned with film grain"}
          </small>
        )}
      </figcaption>
    </figure>
  );
}
