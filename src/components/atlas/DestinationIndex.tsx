"use client";

import { useState } from "react";
import Link from "next/link";
import { Place, type PlaceData } from "./Place";

export function DestinationIndex({ destinations }: { destinations: PlaceData[] }) {
  const [selected, select] = useState("havana");
  const place = destinations.find(p => p.slug === selected) ?? destinations[0];
  if (!place) return null;
  const index = destinations.indexOf(place);
  const step = (n: number) => select(destinations[(index + n + destinations.length) % destinations.length].slug);
  return (
    <section className="places" aria-label="Fragrances by place" id="places">
      <div className="place-details">
        <p className="caption">The Atlas &nbsp; / &nbsp; {String(index+1).padStart(2, "0")} of {destinations.length}</p>
        <h2>By <em>destination</em></h2>
        <select aria-label="Choose a destination" value={place.slug} onChange={event => select(event.target.value)}>
          {destinations.map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select>
        <div className="place-steps">
          <button type="button" aria-label="Previous destination" onClick={() => step(-1)}>←</button>
          <button type="button" aria-label="Next destination" onClick={() => step(1)}>→</button>
          <Link href={`/product/${place.slug}`}>View fragrance</Link>
        </div>
      </div>
      <div aria-live="polite"><Place key={place.slug} {...place} /></div>
    </section>
  );
}
