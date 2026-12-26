"use client";


import { useSearchParams } from "next/navigation";
import { PageIntro } from "../PageIntro";
import { motion } from "framer-motion";
import { GlobalFooter } from "@/components/navigation";

import Image from "next/image";
import Link from "next/link";
import { urlForImage } from "@/sanity/lib/image";

import { getPlaceholderImageUrl } from "@/lib/placeholder-image";
import { PlaceholderImagesQueryResult } from "@/sanity/lib/queries";
import { DestinationIndex } from "@/components/atlas/DestinationIndex";
import { useState } from "react";

interface Territory {
  id: string;
  name: string;
  tagline: string;
  description: string;
  color: string;
  products: Array<{
    _id: string;
    title: string;
    slug: { current: string };
    price?: number;
    volume?: string;
    productFormat?: string;
    mainImage?: unknown;
    shopifyPreviewImageUrl?: string;
    shopifyImage?: string;
    fieldReport?: {
      image?: unknown;
    };
    inStock?: boolean;
    legacyName?: string;
    showLegacyName?: boolean;
    scentProfile?: string;
    latitude?: number;
    longitude?: number;
    gpsCoordinates?: string;
    evocationLocation?: string;
    evocationStory?: string[];
  }>;
}

interface Props {
  territories: Territory[];
  placeholderImages?: PlaceholderImagesQueryResult | null;
}

export function AtlasClient({ territories, placeholderImages }: Props) {

  const searchParams = useSearchParams();
  const [availableOnly, setAvailableOnly] = useState(false);
  const requested = searchParams.get("territory")?.toLowerCase();
  const activeTerritory = territories.find(t => t.id === requested)?.id ?? null;
  const visible = territories
    .filter(t => activeTerritory === null || activeTerritory === t.id)
    .map(t => availableOnly ? { ...t, products: t.products.filter(p => p.inStock === true) } : t);
  const oils = visible.flatMap(t => t.products);
  const destinations = oils
    .filter(p => p.gpsCoordinates && p.slug?.current)
    .map(p => ({ name: p.evocationLocation || p.title, coordinates: p.gpsCoordinates, slug: p.slug.current }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));

  function handleTerritorySelect(id: string | null) {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("territory", id);
    else url.searchParams.delete("territory");
    window.history.replaceState(null, "", url);
  }

  return (
    <div className="collection atlas min-h-screen bg-theme-alabaster text-theme-charcoal overflow-x-hidden">
      <main id="main-content" tabIndex={-1}>
      <PageIntro
        label={<span role="status">{oils.length} {oils.length === 1 ? "perfume oil" : "perfume oils"}</span>}
        description="Choose a scent family or browse all the oils."
        link={{ href: "/quiz", text: "Find a fragrance" }}
      >
        The Atlas
      </PageIntro>

      <nav className="families" aria-label="Filter perfume oils">
        {[{ id: null, name: "All" }, ...territories].map(({ id, name }) => (
          <button
            key={id ?? "all"}
            type="button"
            aria-pressed={activeTerritory === id}
            onClick={() => handleTerritorySelect(id)}
          >
            {name}
          </button>
        ))}
      </nav>
      <div className="catalog-tools">
        <label>
          <input type="checkbox" checked={availableOnly} onChange={e => setAvailableOnly(e.target.checked)} />
          In stock only
        </label>
        {destinations.length > 0 && <a href="#places">Browse by destination ↓</a>}
      </div>

      {/* Territories Grid */}
      <section className="pb-20 md:pb-24 px-4 md:px-24">
        <div className="max-w-[1800px] mx-auto space-y-8 md:space-y-12">
          {visible
            .map((territory, index) => (
              <motion.div
                key={territory.id}

                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="space-y-3 md:space-y-4 scroll-mt-24"
              >
                {/* Territory Header - Compact */}
                <div className="flex flex-row items-end justify-between gap-2 md:gap-4 border-b border-theme-charcoal/10 pb-2 md:pb-4 min-w-0">
                  <div className="min-w-0 flex-1 md:flex items-baseline gap-3 md:gap-4">
                    <h2 className="text-2xl md:text-4xl font-serif italic tracking-tighter leading-tight break-words">
                      {territory.name}
                    </h2>
                    <p className="font-serif text-base opacity-75">
                      {territory.tagline}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <p className="font-mono text-[10px] md:text-xs uppercase tracking-[0.2em] opacity-50 whitespace-nowrap">
                      {territory.products.length} {territory.products.length === 1 ? "oil" : "oils"}
                    </p>

                  </div>
                </div>

                {/* Product Grid - Amouage-style clean layout */}
                {territory.products.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-4 md:gap-x-6 md:gap-y-8">
                    {territory.products.map((product) => (
                      <Link
                        key={product._id}
                        href={`/product/${product.slug.current}`}
                        className="group flex flex-col bg-[#f8f6f3] hover:bg-[#f5f2ee] transition-colors"
                      >
                        {/* Product Image */}
                        <div className="relative aspect-square overflow-hidden">
                          {(() => {
                            const sanityImage = product.mainImage || product.fieldReport?.image;
                            const imageUrl = sanityImage ? urlForImage(sanityImage) : null;
                            const shopifyImageUrl = product.shopifyPreviewImageUrl || product.shopifyImage;

                            if (imageUrl) {
                              try {
                                const imageSrc = imageUrl.width(500).height(500).url();
                                return (
                                  <Image
                                    src={imageSrc}
                                    alt={product.title || 'Product image'}
                                    fill
                                    sizes="(max-width: 768px) 50vw, 25vw"
                                    className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.style.display = 'none';
                                    }}
                                  />
                                );
                              } catch (error) {
                                console.warn('Failed to generate image URL:', product.title, error);
                              }
                            }

                            if (shopifyImageUrl) {
                              return (
                                <Image
                                  src={shopifyImageUrl}
                                  alt={product.title || 'Product image'}
                                  fill
                                  sizes="(max-width: 768px) 50vw, 25vw"
                                  className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                  }}
                                />
                              );
                            }

                            // Use placeholder image for products without images
                            return (
                              <Image
                                src={getPlaceholderImageUrl('atlas', placeholderImages)}
                                alt={`${product.title} - Coming soon`}
                                fill
                                sizes="(max-width: 768px) 50vw, 25vw"
                                className="object-cover opacity-60 grayscale group-hover:opacity-80 group-hover:grayscale-0 transition-all duration-500"
                                onError={(e) => {
                                  // Fallback to text if placeholder image fails to load
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const parent = target.parentElement;
                                  if (parent) {
                                    parent.innerHTML = '<div class="absolute inset-0 flex items-center justify-center"><span class="font-mono text-[10px] uppercase tracking-widest opacity-20">Out of stock</span></div>';
                                  }
                                }}
                              />
                            );
                          })()}
                        </div>

                        {/* Product Info - Centered in text area */}
                        <div className="product-caption">
                          <h3 className="font-sans text-xs md:text-base font-medium tracking-[0.15em] uppercase break-words line-clamp-2">
                            {product.title}
                          </h3>
                          {product.inStock === false ? (
                            <p className="text-[10px] md:text-sm tracking-wider opacity-50">
                              Out of stock
                            </p>
                          ) : (
                            <p className="text-xs md:text-base tracking-wide">
                              {product.price ? `From $${product.price}` : 'Check availability'}
                            </p>
                          )}
                        </div>
                      </Link>
                    ))}

                  </div>
                ) : (
                  <div className="py-20 text-center bg-[#f8f6f3]">
                    <span className="font-mono text-xs uppercase tracking-widest opacity-75">
                      {availableOnly ? "No confirmed stock in this family" : "No oils listed"}
                    </span>
                  </div>
                )}
              </motion.div>
            ))}
        </div>
      </section>

      <DestinationIndex destinations={destinations} />

      </main>
      <GlobalFooter theme="dark" />
    </div>
  );
}
