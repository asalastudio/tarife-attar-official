import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/client";
import { featuredProductsQuery, placeholderImagesQuery, PlaceholderImagesQueryResult, portsOfCallQuery, PortOfCall, giftProductsQuery } from "@/sanity/lib/queries";
import { Product } from "@/types";
import { availableFeaturedProducts } from "@/lib/shopify/featured-products";
import { getFeaturedAvailability } from "@/lib/shopify/client";
import { HomeClient } from "./HomeClient";
import { HomeSections, type GiftProduct } from "./HomeSections";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Tarife Attar: Artisanal Perfume Oils & Rare Attars',
  description: 'Explore 28 perfume oils in the Atlas, browse rare attars in the Relic collection, or find a fragrance by its notes.',
  openGraph: {
    title: 'Tarife Attar: Artisanal Perfume Oils & Rare Attars',
    description: 'Explore the Atlas collection of perfume oils and the Relic collection of rare attars.',
    url: 'https://tarifeattar.com',
  },
  alternates: {
    canonical: 'https://tarifeattar.com',
  },
};

export default function Home() {
  return (
    <HomeClient>
      <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
        <HomeCollection />
      </Suspense>
    </HomeClient>
  );
}

async function HomeCollection() {
  const [featuredProducts, placeholderImages, portsOfCall, giftProducts] = await Promise.all([
    sanityFetch<Product[]>({
      query: featuredProductsQuery,
      tags: ['featured-products'],
      revalidate: 0, // Always fetch fresh, rely on webhook for revalidation
    }),
    sanityFetch<PlaceholderImagesQueryResult>({
      query: placeholderImagesQuery,
      tags: ['placeholder-images'],
      revalidate: 0,
    }),
    sanityFetch<PortOfCall[]>({
      query: portsOfCallQuery,
      tags: ['ports-of-call'],
      revalidate: 0,
    }),
    sanityFetch<GiftProduct[]>({
      query: giftProductsQuery,
      tags: ['gift-products'],
      revalidate: 0,
    }),
  ]);

  const availableProducts = await availableFeaturedProducts(featuredProducts || [], getFeaturedAvailability);

  return <HomeSections featuredProducts={availableProducts} placeholderImages={placeholderImages} portsOfCall={portsOfCall || []} giftProducts={giftProducts || []} />;
}
