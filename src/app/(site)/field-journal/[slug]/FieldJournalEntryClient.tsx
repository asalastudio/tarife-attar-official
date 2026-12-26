"use client";

import { ArrowLeft } from '@phosphor-icons/react';
import { authors, categories, formatDate, territories } from '../journalLabels';
import Image from 'next/image';
import Link from 'next/link';
import { PortableText } from '@portabletext/react';
import { urlForImage } from '@/sanity/lib/image';
import { getPlaceholderImageUrl } from '@/lib/placeholder-image';
import { GlobalFooter } from '@/components/navigation';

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

const SEASON_LABELS: Record<string, string> = {
    spring: 'Spring Equinox',
    summer: 'Summer Solstice',
    autumn: 'Autumn Equinox',
    winter: 'Winter Solstice',
};

// Custom Portable Text components for rich content rendering
const portableTextComponents = {
    types: {
        image: ({ value }: { value?: { asset?: { _ref?: string }; alt?: string; caption?: string } }) => {
            if (!value?.asset?._ref) {
                return null;
            }
            return (
                <figure className="my-10">
                    <div className="relative aspect-[16/10] overflow-hidden">
                        <Image
                            src={urlForImage(value)?.width(1200)?.url() || ''}
                            alt={value.alt || 'Journal image'}
                            fill
                            className="object-cover"
                        />
                    </div>
                    {value.caption && (
                        <figcaption className="mt-3 font-sans text-[0.8125rem] text-theme-charcoal/75">
                            {value.caption}
                        </figcaption>
                    )}
                </figure>
            );
        },
    },
    block: {
        h2: ({ children }: { children?: React.ReactNode }) => (
            <h2 className="text-3xl font-serif tracking-tight mt-12 mb-6">{children}</h2>
        ),
        h3: ({ children }: { children?: React.ReactNode }) => (
            <h3 className="text-2xl font-serif tracking-tight mt-10 mb-4">{children}</h3>
        ),
        blockquote: ({ children }: { children?: React.ReactNode }) => (
            <blockquote className="my-8 pl-6 border-l-2 border-theme-gold/40 font-serif italic text-xl text-theme-charcoal/70">
                {children}
            </blockquote>
        ),
        normal: ({ children }: { children?: React.ReactNode }) => (
            <p className="mb-6 font-serif text-lg leading-relaxed text-theme-charcoal/80">{children}</p>
        ),
    },
    marks: {
        strong: ({ children }: { children?: React.ReactNode }) => (
            <strong className="font-semibold text-theme-charcoal">{children}</strong>
        ),
        em: ({ children }: { children?: React.ReactNode }) => (
            <em className="italic">{children}</em>
        ),
        link: ({ children, value }: { children?: React.ReactNode; value?: { href?: string } }) => (
            <a
                href={value?.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#735330] underline underline-offset-4"
            >
                {children}
            </a>
        ),
    },
};

export function FieldJournalEntryClient({ entry }: Props) {
    const place = entry.expeditionData;
    const territory = territories.find(t => t.id === place?.territory);
    const category = categories[entry.category || ''];
    const coordinates = place?.gpsCoordinates?.display;

    return (
        <div className="min-h-screen bg-theme-alabaster text-theme-charcoal">
            <main>
                <nav aria-label="Field Journal" className="max-w-3xl mx-auto px-5 sm:px-8 py-4">
                    <Link href="/field-journal" className="inline-flex items-center gap-2 min-h-11 font-sans text-sm font-medium hover:underline underline-offset-4">
                        <ArrowLeft aria-hidden size={17} />
                        Field Journal
                    </Link>
                </nav>

                <article>
                    {/* Cover Image */}
                    {(() => {
                        if (!entry.coverImage) return null;
                        const coverImageUrl = urlForImage(entry.coverImage);
                        if (!coverImageUrl) return null;
                        return (
                            <div className="relative h-[40vh] md:h-[50vh] mb-12">
                                <Image
                                    src={coverImageUrl.width(1600).height(900).url()}
                                    alt={entry.title}
                                    fill
                                    className="object-cover"
                                    priority
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-theme-alabaster via-transparent to-transparent" />
                            </div>
                        );
                    })()}

                    {/* Content Container */}
                    <div className="max-w-3xl mx-auto px-5 sm:px-8">
                        <header className="border-y border-theme-charcoal/20 py-7 md:py-10 font-sans">
                            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 text-xs">
                                <span className="uppercase tracking-[0.1em] font-medium text-[#735330]">{category || 'Field note'}</span>
                                {entry.publishedAt && (
                                    <time dateTime={entry.publishedAt} className="text-theme-charcoal/75">{formatDate(entry.publishedAt)}</time>
                                )}
                            </div>
                            <h1 className="mt-5 font-serif text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.08] tracking-tight">
                                {entry.title}
                            </h1>
                            {entry.subtitle && (
                                <p className="mt-3 text-base leading-relaxed text-theme-charcoal/80 text-pretty">{entry.subtitle}</p>
                            )}
                            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2 text-xs sm:text-[0.8125rem] leading-relaxed text-theme-charcoal/80">
                                {entry.author && <span className="font-medium text-theme-charcoal">{authors[entry.author] || entry.author}</span>}
                                {territory && <span>{territory.label}</span>}
                                {place?.season && <span>{SEASON_LABELS[place.season] || place.season}</span>}
                                {(place?.locationName || coordinates) && (
                                    <div className="basis-full flex flex-wrap gap-x-3">
                                        {place?.locationName && <span>{place.locationName}</span>}
                                        {coordinates && <span>{coordinates}</span>}
                                    </div>
                                )}
                            </div>
                        </header>

                        <div className="py-8 md:py-10">
                            {entry.body && entry.body.length > 0 ? (
                                <PortableText value={entry.body} components={portableTextComponents} />
                            ) : (
                                <p className="font-sans text-base text-theme-charcoal/75 text-center py-12">
                                    Content coming soon...
                                </p>
                            )}
                        </div>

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
                                                <span className="font-mono text-[10px] uppercase tracking-widest text-theme-charcoal/40">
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

                        {/* Back to Journal */}
                        <div className="py-12 text-center">
                            <Link
                                href="/field-journal"
                                className="inline-flex items-center gap-2 font-sans text-sm font-medium hover:text-[#735330] transition-colors"
                            >
                                <ArrowLeft weight="thin" className="w-4 h-4" />
                                Back to Field Journal
                            </Link>
                        </div>
                    </div>
                </article>
            </main>

            <GlobalFooter />
        </div>
    );
}
