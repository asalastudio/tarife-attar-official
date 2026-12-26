"use client";


import { PageIntro } from "../PageIntro";
import { motion } from "framer-motion";
import { GlobalFooter } from "@/components/navigation";
import Image from "next/image";
import { relicAtmosphere } from "@/lib/relic-atmosphere";
import Link from "next/link";
import { urlForImage } from "@/sanity/lib/image";
import { getPlaceholderImageUrl } from "@/lib/placeholder-image";

import { PlaceholderImagesQueryResult } from "@/sanity/lib/queries";

interface RelicProduct {
  _id: string;
  title: string;
  slug: { current: string };
  price?: number;
  priceVaries?: boolean;
  volume?: string;
  productFormat?: string;
  mainImage?: unknown;
  museumExhibit?: {
    exhibitImage?: unknown;
  };
  inStock?: boolean;
  legacyName?: string;
  showLegacyName?: boolean;
}

interface Category {
  id: string;
  name: string;
  description: string;
  productFormat: string;
  count: number;
  products: RelicProduct[];
}

interface Props {
  categories: Category[];
  totalCount: number;
  placeholderImages?: PlaceholderImagesQueryResult | null;
}

export function RelicClient({ categories, totalCount, placeholderImages }: Props) {



  return (
    <div className="collection relic min-h-screen bg-theme-obsidian text-theme-alabaster overflow-x-hidden">
      <main id="main-content" tabIndex={-1}>
      <PageIntro
        label="Rare materials"
        description="Explore attars, essential oils and resins by material."
        link={{ href: "/consult", text: "Ask about a material" }}
      >
        The Relic
      </PageIntro>

      {totalCount === 0 && <p className="px-4 md:px-24 pb-14">No materials are currently listed.</p>}
      <section className="pb-20 md:pb-24 px-4 md:px-24">
        <div className="max-w-[1800px] mx-auto space-y-8 md:space-y-12">
          {categories.filter(category => category.count > 0).map((category, index) => (
            <motion.div
              key={category.id}
              id={category.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="space-y-3 md:space-y-6 scroll-mt-[calc(var(--site-header-h,0px)+24px)]"
            >
              {/* Category Header - Compact inline layout */}
              <div className="flex flex-row items-baseline justify-between gap-4 border-b border-white/10 pb-2 md:pb-4 min-w-0">
                <div className="flex flex-col xl:flex-row items-baseline gap-1 xl:gap-4 min-w-0 flex-1">
                  <h2 className="text-xl md:text-3xl font-serif tracking-tighter leading-tight break-words flex-shrink-0">
                    {category.name}
                  </h2>
                  <p className="hidden md:block font-serif text-base opacity-80 leading-relaxed">
                    {category.description}
                  </p>
                </div>
                <p className="font-mono text-[10px] md:text-xs uppercase tracking-[0.2em] md:tracking-widest opacity-50 flex-shrink-0 whitespace-nowrap">
                  {category.count} {category.count === 1 ? 'item' : 'items'}
                </p>
              </div>

              {/* Product Grid - Clean layout matching Atlas but dark */}
              {category.products.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                  {category.products.map((product) => {
                    const atmosphere = relicAtmosphere(product);
                    return (
                    <Link
                      key={product._id}
                      href={`/product/${product.slug.current}`}
                      className="group flex flex-col bg-[#1a1a1a] hover:bg-[#222] transition-colors"
                    >
                      {/* Product Image */}
                      <div className="relative aspect-square overflow-hidden">
                        {product.museumExhibit?.exhibitImage || product.mainImage ? (() => {
                          const displayImage = product.museumExhibit?.exhibitImage || product.mainImage;
                          const imageUrl = urlForImage(displayImage as any);
                          if (!imageUrl) {
                            return (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="font-mono text-[10px] uppercase tracking-widest opacity-20">
                                  No Image
                                </span>
                              </div>
                            );
                          }

                          try {
                            const imageSrc = imageUrl.width(500).height(500).url();
                            return (
                              <Image
                                src={imageSrc}
                                alt={product.title || 'Product image'}
                                fill
                                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                                className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                }}
                              />
                            );
                          } catch (error) {
                            console.warn('Failed to generate image URL:', product.title, error);
                            // Use Relic-specific placeholder image if Sanity image fails
                            return (
                              <Image
                                src={getPlaceholderImageUrl('relic', placeholderImages)}
                                alt={`${product.title} - Coming soon`}
                                fill
                                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                                className="object-cover opacity-60 grayscale group-hover:opacity-80 group-hover:grayscale-0 transition-all duration-500"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const parent = target.parentElement;
                                  if (parent) {
                                    parent.innerHTML = '<div class="absolute inset-0 flex items-center justify-center"><span class="font-mono text-[10px] uppercase tracking-widest opacity-20">Coming Soon</span></div>';
                                  }
                                }}
                              />
                            );
                          }
                        })() : atmosphere ? (
                          <Image
                            src={atmosphere.src}
                            alt={atmosphere.alt}
                            fill
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                            className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                          />
                        ) : (
                          // Use Relic-specific placeholder image for products without images
                          <Image
                            src={getPlaceholderImageUrl('relic', placeholderImages)}
                            alt={`${product.title} - Coming soon`}
                            fill
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                            className="object-cover opacity-60 grayscale group-hover:opacity-80 group-hover:grayscale-0 transition-all duration-500"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                parent.innerHTML = '<div class="absolute inset-0 flex items-center justify-center"><span class="font-mono text-[10px] uppercase tracking-widest opacity-20">Coming Soon</span></div>';
                              }
                            }}
                          />
                        )}
                      </div>
                      
                      {/* Product Info - Minimal like Atlas */}
                      <div className="product-caption">
                        <h3 className="font-serif italic text-xs md:text-base tracking-wide break-words line-clamp-2">
                          {product.title}
                        </h3>
                        {product.inStock === false ? (
                          <p className="font-mono text-[10px] md:text-sm tracking-wider opacity-40">
                            Out of Stock
                          </p>
                        ) : product.price ? (
                          <p className="text-xs md:text-base tracking-wide opacity-70">
                            {product.priceVaries && 'From '}${product.price}
                          </p>
                        ) : <p className="text-sm">Check availability</p>}
                      </div>
                    </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="py-20 text-center bg-[#1a1a1a]">
                  <span className="font-mono text-xs uppercase tracking-widest opacity-30">
                    No specimens in this category yet
                  </span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      </main>
      <GlobalFooter theme="dark" hideQuiz />
    </div>
  );
}
