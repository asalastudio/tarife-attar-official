"use client";


import { PageIntro } from "../PageIntro";
import { motion } from "framer-motion";
import { GlobalFooter } from "@/components/navigation";
import Image from "next/image";
import Link from "next/link";
import { urlForImage } from "@/sanity/lib/image";
import { getPlaceholderImageUrl } from "@/lib/placeholder-image";

import { PlaceholderImagesQueryResult } from "@/sanity/lib/queries";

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
  legacyName?: string;
  showLegacyName?: boolean;
}

interface Props {
  products: GiftProduct[];
  totalCount: number;
  placeholderImages?: PlaceholderImagesQueryResult | null;
}

export function GiftClient({ products, placeholderImages }: Props) {


  return (
    <div className="collection gift min-h-screen bg-theme-alabaster text-theme-charcoal overflow-x-hidden">
      <main id="main-content" tabIndex={-1}>
      <PageIntro
        label="Perfume oils"
        description="Try a few oils before choosing a full bottle, or share a set with someone else."
        link={{ href: "/quiz", text: "Help me choose" }}
      >
        Gift sets
      </PageIntro>

      {/* Products */}
      <section className="pb-20 md:pb-24 px-4 md:px-24">
        <div className="max-w-[1800px] mx-auto">
          {products.length > 0 ? (
            <div className={products.length === 1 ? "solo-gift" : "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"}>
              {products.map((product, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                >
                  <Link
                    href={`/product/${product.slug.current}`}
                    className="group flex flex-col bg-theme-alabaster hover:bg-theme-charcoal/[0.03] transition-colors"
                  >
                    {/* Product Image */}
                    <div className="relative aspect-square overflow-hidden">
                      {product.compareAtPrice && product.price && product.compareAtPrice > product.price && (
                        <div className="absolute top-2 left-2 z-10 bg-theme-charcoal text-theme-alabaster px-2 py-1">
                          <span className="font-mono text-[9px] md:text-[10px] uppercase tracking-widest">
                            {Math.round((1 - product.price / product.compareAtPrice) * 100)}% Off
                          </span>
                        </div>
                      )}
                      {(() => {
                        const sanityImage = product.mainImage;
                        const imageUrl = sanityImage ? urlForImage(sanityImage as any) : null;
                        const shopifyImageUrl = product.shopifyPreviewImageUrl || product.shopifyImage;

                        if (imageUrl) {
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
                          }
                        }

                        if (shopifyImageUrl) {
                          return (
                            <Image
                              src={shopifyImageUrl}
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
                        }

                        return (
                          <Image
                            src={getPlaceholderImageUrl('gift', placeholderImages)}
                            alt={`${product.title} - Coming soon`}
                            fill
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                            className="object-cover opacity-60 grayscale group-hover:opacity-80 group-hover:grayscale-0 transition-all duration-500"
                          />
                        );
                      })()}
                    </div>

                    {/* Product Info */}
                    <div className="product-caption">
                      <h3 className="font-serif italic text-xs md:text-base tracking-wide break-words line-clamp-2">
                        {product.title}
                      </h3>
                      {product.setSize && (
                        <p className="font-mono text-[9px] md:text-[10px] uppercase tracking-widest opacity-50">
                          {product.setSize}-Piece Set{product.pieceFormat ? ` · ${product.pieceFormat}` : ''}
                        </p>
                      )}
                      {product.inStock === false ? (
                        <p className="font-mono text-[10px] md:text-sm tracking-wider opacity-40">
                          Out of Stock
                        </p>
                      ) : product.price ? (
                        <p className="text-xs md:text-base tracking-wide opacity-70 flex items-center justify-center gap-2">
                          {product.compareAtPrice && product.compareAtPrice > product.price && (
                            <span className="opacity-50 line-through">${product.compareAtPrice}</span>
                          )}
                          <span>${product.price}</span>
                        </p>
                      ) : <p className="text-sm">Check availability</p>}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center bg-theme-charcoal/[0.03]">
              <span className="font-mono text-xs uppercase tracking-widest opacity-30">
                No gift sets available yet
              </span>
            </div>
          )}
        </div>
      </section>

      </main>
      <GlobalFooter theme="light" hideQuiz />
    </div>
  );
}
