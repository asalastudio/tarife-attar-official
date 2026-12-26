import { pageMetadata } from '@/lib/storefront-metadata';
import { collectionAvailability } from "@/lib/shopify/featured-products";
import { getFeaturedAvailability } from "@/lib/shopify/client";
import { sanityFetch } from "@/sanity/lib/client";
import { giftProductsQuery, placeholderImagesQuery, PlaceholderImagesQueryResult } from "@/sanity/lib/queries";
import { GiftClient } from "./GiftClient";

export const metadata = pageMetadata(
  '/gift',
  'Gift Sets',
  'Explore the Traveler Set and compare the fragrances, sizes and prices in our collection of perfume oil gifts.'
);

interface GiftProduct {
  _id: string;
  title: string;
  slug: { current: string };
  price?: number;
  compareAtPrice?: number;
  volume?: string;
  mainImage?: unknown;
  shopifyPreviewImageUrl?: string;
  shopifyImage?: string;
  inStock?: boolean;
  setSize?: number;
  pieceFormat?: string;
}

export default async function GiftPage() {
  const [candidates, placeholderImages] = await Promise.all([
    sanityFetch<GiftProduct[]>({
      query: giftProductsQuery,
      tags: ["gift-products"],
      revalidate: 0, // Always fetch fresh data, rely on webhook for revalidation
    }),
    sanityFetch<PlaceholderImagesQueryResult>({
      query: placeholderImagesQuery,
      tags: ["placeholder-images"],
      revalidate: 0,
    })
  ]);

  const products = await collectionAvailability(candidates, getFeaturedAvailability);
  if (process.env.NODE_ENV === 'development') {
    console.log('[Gift Page] Total products fetched:', products.length);
  }

  return <GiftClient products={products} totalCount={products.length} placeholderImages={placeholderImages} />;
}
