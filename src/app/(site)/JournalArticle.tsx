import { ArrowLeft } from '@phosphor-icons/react';
import { formatDate, territories } from './field-journal/journalLabels';
import Image from 'next/image';
import Link from 'next/link';
import { PortableText } from '@portabletext/react';
import { urlForImage } from '@/sanity/lib/image';
import type { ReactNode } from 'react';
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
            <p className="mb-6 font-serif text-[1.1875rem] leading-[1.65] text-theme-charcoal/90">{children}</p>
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


interface ArticleProps {
  journal: 'Field Journal' | 'Journal';
  entry: {
    title: string;
    subtitle?: string;
    publishedAt?: string;
    author?: string;
    coverImage?: Parameters<typeof urlForImage>[0];
    expeditionData?: ExpeditionData;
    body?: { _type: string; _key?: string }[];
  };
  category: string;
  children?: ReactNode;
}

export function JournalArticle({ journal, entry, category, children }: ArticleProps) {
    const href = journal === 'Journal' ? '/journal' : '/field-journal';
    const place = entry.expeditionData;
    const territory = territories.find(t => t.id === place?.territory);
    const coordinates = place?.gpsCoordinates?.display;

    return (
        <div className="min-h-screen bg-theme-alabaster text-theme-charcoal">
            <main id="main-content" tabIndex={-1}>
                <nav aria-label={journal} className="max-w-3xl mx-auto px-5 sm:px-8 py-4">
                    <Link href={href} className="inline-flex items-center gap-2 min-h-11 font-sans text-sm font-medium hover:underline underline-offset-4">
                        <ArrowLeft aria-hidden size={17} />
                        {journal}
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
                            <div className="empty:hidden mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2 text-xs sm:text-[0.8125rem] leading-relaxed text-theme-charcoal/80">
                                {entry.author && <span className="font-medium text-theme-charcoal">{entry.author}</span>}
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

                        <div className="journal-prose py-8 md:py-10">
                            {entry.body && entry.body.length > 0 ? (
                                <PortableText value={entry.body} components={portableTextComponents} />
                            ) : (
                                <p className="font-sans text-base text-theme-charcoal/75 text-center py-12">
                                    Content coming soon...
                                </p>
                            )}
                        </div>

                        {children}
                        {/* Back to Journal */}
                        <div className="py-12 text-center">
                            <Link
                                href={href}
                                className="inline-flex items-center gap-2 font-sans text-sm font-medium hover:text-[#735330] transition-colors"
                            >
                                <ArrowLeft weight="thin" className="w-4 h-4" />
                                Back to {journal}
                            </Link>
                        </div>
                    </div>
                </article>
            </main>

            <GlobalFooter />
        </div>
    );
}
