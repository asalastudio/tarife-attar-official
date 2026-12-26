"use client";

import { JournalArticle } from '../../JournalArticle';
import { authors, categories, territories } from '../journalLabels';
import Image from 'next/image';
import Link from 'next/link';
import { urlForImage } from '@/sanity/lib/image';
import { getPlaceholderImageUrl } from '@/lib/placeholder-image';

interface ExpeditionData {
    territory?: string;
    locationName?: string;
    gpsCoordinates?: {
        latitude?: number;
        longitude?: number;
        display?: string;
    };
    region?: string;
    season?: string;
}

interface SEOData {
    metaTitle?: string;
    metaDescription?: string;
    ogImage?: unknown;
    keywords?: string[];
    canonicalUrl?: string;
}

interface FeaturedProduct {
    _id: string;
    title: string;
    slug: { current: string };
    mainImage?: Parameters<typeof urlForImage>[0];
    price?: number;
    collectionType?: string;
    atmosphere?: string;
}

interface RelatedEntry {
    _id: string;
    title: string;
    slug: { current: string };
    excerpt?: string;
    coverImage?: Parameters<typeof urlForImage>[0];
    territory?: string;
}

export interface FieldJournalEntry {
    _id: string;
    title: string;
    slug: { current: string };
    subtitle?: string;
    excerpt?: string;
    body?: { _type: string; _key?: string }[];
    coverImage?: Parameters<typeof urlForImage>[0];
    author?: string;
    publishedAt?: string;
    category?: string;
    expeditionData?: ExpeditionData;
    seo?: SEOData;
    featuredProducts?: FeaturedProduct[];
    relatedEntries?: RelatedEntry[];
}

interface Props {
    entry: FieldJournalEntry;
}


export function FieldJournalEntryClient({ entry }: Props) {
    const author = entry.author && (authors[entry.author] || entry.author);
    return (
        <JournalArticle
            journal="Field Journal"
            entry={{ ...entry, author }}
            category={categories[entry.category || ''] || 'Field note'}
        >
            {/* Featured Products */}
            {entry.featuredProducts && entry.featuredProducts.length > 0 && (
                <div className="py-12 border-t border-theme-charcoal/10">
                    <h3 className="font-sans font-medium text-xs uppercase tracking-[0.1em] text-theme-charcoal/80 mb-6">
                        Featured in This Dispatch
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        {entry.featuredProducts.map((product) => (
                            <Link
                                key={product._id}
                                href={`/product/${product.slug?.current}`}
                                className="group"
                            >
                                <div className="relative aspect-square rounded-lg overflow-hidden bg-theme-charcoal/5 mb-3">
                                    {product.mainImage ? (
                                        <Image
                                            src={urlForImage(product.mainImage)?.width(400)?.height(400)?.url() || ''}
                                            alt={product.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <Image
                                            src={getPlaceholderImageUrl()}
                                            alt={`${product.title} - Coming soon`}
                                            fill
                                            sizes="(max-width: 768px) 50vw, 400px"
                                            className="object-cover opacity-60 grayscale group-hover:opacity-80 group-hover:grayscale-0 transition-all duration-500"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.style.display = 'none';
                                                const parent = target.parentElement;
                                                if (parent) {
                                                    parent.innerHTML = `<div class="w-full h-full flex items-center justify-center"><span class="font-mono text-[8px] uppercase tracking-widest opacity-20">${product.collectionType}</span></div>`;
                                                }
                                            }}
                                        />
                                    )}
                                </div>
                                <h4 className="font-serif text-sm group-hover:text-[#735330] transition-colors">
                                    {product.title}
                                </h4>
                                {product.price && (
                                    <span className="font-sans text-sm text-theme-charcoal/80">
                                        ${product.price}
                                    </span>
                                )}
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Related Entries */}
            {entry.relatedEntries && entry.relatedEntries.length > 0 && (
                <div className="py-12 border-t border-theme-charcoal/10">
                    <h3 className="font-sans font-medium text-xs uppercase tracking-[0.1em] text-theme-charcoal/80 mb-6">
                        Related Dispatches
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                        {entry.relatedEntries.map((related) => {
                            const relatedTerritory = territories.find(t => t.id === related.territory);
                            return (
                                <Link
                                    key={related._id}
                                    href={`/field-journal/${related.slug?.current}`}
                                    className="group flex items-center gap-4 py-3"
                                >
                                    {(() => {
                                        if (!related.coverImage) return null;
                                        const relatedImageUrl = urlForImage(related.coverImage);
                                        if (!relatedImageUrl) return null;
                                        return (
                                            <div className="relative w-24 h-24 overflow-hidden flex-shrink-0">
                                                <Image
                                                    src={relatedImageUrl.width(200).height(200).url()}
                                                    alt={related.title}
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                        );
                                    })()}
                                    <div className="flex-1 min-w-0">
                                        {relatedTerritory && (
                                            <span className="block font-sans text-xs font-medium uppercase tracking-[0.1em] mb-2 text-[#735330]">
                                                {relatedTerritory.label}
                                            </span>
                                        )}
                                        <h4 className="font-serif text-lg group-hover:text-[#735330] transition-colors line-clamp-2">
                                            {related.title}
                                        </h4>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}
        </JournalArticle>
    );
}
