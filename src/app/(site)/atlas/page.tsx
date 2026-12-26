import { pageMetadata } from '@/lib/storefront-metadata';
import { collectionAvailability } from "@/lib/shopify/featured-products";
import { getFeaturedAvailability } from "@/lib/shopify/client";
import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/client";
import {
  atlasProductsByTerritoryQuery,
  placeholderImagesQuery,
  PlaceholderImagesQueryResult,
} from "@/sanity/lib/queries";
import { AtlasClient } from "./AtlasClient";

export const metadata = pageMetadata(
  '/atlas',
  'The Atlas — Perfume Oils',
  'Explore the Ember, Tidal, Petal and Terra scent families. Browse concentrated perfume oils by destination or filter by availability.'
);

// Territory metadata (static) - Order: Ember, Tidal, Petal, Terra
const TERRITORIES = [
  {
    id: "ember",
    name: "Ember",
    tagline: "Warm amber, spice and gourmand notes.",
    description: "Warm, gourmand, and spiced oils inspired by the heat of distant markets and caravan trails.",
    color: "from-amber-900/20 to-transparent",
  },
  {
    id: "tidal",
    name: "Tidal",
    tagline: "Sea salt and fresh marine notes.",
    description: "Aquatic, fresh, and marine compositions that capture coastal atmospheres and oceanic depths.",
    color: "from-blue-900/20 to-transparent",
  },
  {
    id: "petal",
    name: "Petal",
    tagline: "Flowers, herbs and green leaves.",
    description: "Floral and herbaceous compositions drawn from botanical gardens and wild meadows.",
    color: "from-rose-900/20 to-transparent",
  },
  {
    id: "terra",
    name: "Terra",
    tagline: "Oud, dry woods and earth.",
    description: "Woody and exotic oils grounded in ancient forests, rare ouds, and earthen depths.",
    color: "from-stone-900/20 to-transparent",
  },
];

interface AtlasProduct {
  _id: string;
  title: string;
  slug: { current: string };
  price?: number;
  volume?: string;
  productFormat?: string;
  mainImage?: unknown;
  atmosphere: string;
  inStock?: boolean;
}

export default async function AtlasPage() {
  const [candidates, placeholderImages] = await Promise.all([
    sanityFetch<AtlasProduct[]>({
      query: atlasProductsByTerritoryQuery,
      tags: ["atlas-products"],
      revalidate: 0, // Always fetch fresh data, rely on webhook for revalidation
    }),
    sanityFetch<PlaceholderImagesQueryResult>({
      query: placeholderImagesQuery,
      tags: ["placeholder-images"],
      revalidate: 0,
    }),
  ]);
  const products = await collectionAvailability(candidates, getFeaturedAvailability);

  // Group products by territory
  const productsByTerritory = TERRITORIES.map((territory) => ({
    ...territory,
    products: products.filter((p) => p.atmosphere === territory.id),
  }));

  return (
    <Suspense fallback={<div className="min-h-screen bg-theme-alabaster" />}>
      <AtlasClient territories={productsByTerritory} placeholderImages={placeholderImages} />
    </Suspense>
  );
}
