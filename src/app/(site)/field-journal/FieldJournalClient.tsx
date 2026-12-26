"use client";

import { useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import Image from 'next/image';
import Link from 'next/link';
import { urlForImage } from '@/sanity/lib/image';
import { GlobalFooter } from '@/components/navigation';
import { categories, formatDate, territories } from './journalLabels';

export interface FieldJournalEntry {
    _id: string;
    title: string;
    slug: { current: string };
    subtitle?: string;
    excerpt?: string;
    coverImage?: Parameters<typeof urlForImage>[0];
    publishedAt?: string;
    category?: string;
    territory?: string;
    locationName?: string;
}

function JournalRow({ entry }: { entry: FieldJournalEntry }) {
    const image = urlForImage(entry.coverImage);
    const summary = entry.subtitle || entry.excerpt;
    const category = categories[entry.category || ''] || 'Field note';

    return (
        <article>
            <Link
                href={`/field-journal/${entry.slug.current}`}
                className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 py-6 sm:py-8 lg:grid-cols-[1fr_3fr_1.35fr_auto] lg:gap-x-8 xl:py-10"
            >
                <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs lg:col-span-1 lg:flex-col lg:items-start lg:gap-2">
                    <span className="font-medium uppercase tracking-[0.1em] text-[#735330]">{category}</span>
                    {entry.publishedAt && (
                        <time dateTime={entry.publishedAt} className="text-theme-charcoal/75">
                            {formatDate(entry.publishedAt)}
                        </time>
                    )}
                </div>
                <div className="col-span-2 flex min-w-0 items-center gap-5 lg:col-span-1">
                    {image && (
                        <Image
                            src={image.width(240).height(240).fit('crop').url()}
                            width={96}
                            height={96}
                            alt=""
                            className="w-20 shrink-0 sm:w-24"
                        />
                    )}
                    <div className="min-w-0">
                        <h2 className="font-serif text-[clamp(1.625rem,2.5vw,2.25rem)] leading-[1.12] tracking-tight group-hover:text-[#735330] transition-colors">
                            {entry.title}
                        </h2>
                        {summary && <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-theme-charcoal/80 text-pretty">{summary}</p>}
                    </div>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-theme-charcoal/75 lg:flex-col lg:gap-2">
                    {entry.territory && <span className="uppercase tracking-[0.1em] font-medium text-theme-charcoal">{entry.territory}</span>}
                    {entry.locationName && <span className="leading-relaxed">{entry.locationName}</span>}
                </div>
                <ArrowRight aria-hidden size={21} weight="light" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </Link>
        </article>
    );
}

export function FieldJournalClient({ entries }: { entries: FieldJournalEntry[] }) {
    const [selected, setSelected] = useState('all');
    const available = territories.filter(({ id }) => entries.some(entry => entry.territory === id));
    const active = available.some(({ id }) => id === selected) ? selected : 'all';
    const visible = active === 'all' ? entries : entries.filter(entry => entry.territory === active);

    return (
        <>
            <main className="mx-auto max-w-[1440px] px-5 sm:px-12 lg:px-16 xl:px-20 pt-10 md:pt-16 pb-16 lg:pb-24 font-sans text-theme-charcoal">
                <header className="flex flex-col gap-3 pb-6 md:flex-row md:items-end md:justify-between md:pb-10">
                    <div>
                        <h1 className="font-serif text-[clamp(2.625rem,5vw,4.25rem)] leading-[1.05] tracking-[-0.035em]">Field Journal</h1>
                        <p className="mt-3 text-sm sm:text-base leading-relaxed text-theme-charcoal/80 text-pretty">
                            Notes on fragrance, raw materials and the places they come from.
                        </p>
                    </div>
                    <Link href="/journal" className="inline-flex w-fit shrink-0 items-center gap-3 min-h-11 text-sm font-medium hover:underline underline-offset-4">
                        Main Journal <ArrowRight aria-hidden size={17} />
                    </Link>
                </header>
                {available.length > 0 && (
                    <div className="flex items-center justify-between border-t border-theme-charcoal/20">
                        <div role="group" aria-label="Filter by territory" className="flex flex-wrap gap-x-5 sm:gap-x-10">
                            {[{ id: 'all', label: 'All territories' }, ...available].map(({ id, label }) => (
                                <button
                                    type="button"
                                    key={id}
                                    aria-pressed={active === id}
                                    onClick={() => setSelected(id)}
                                    className="min-h-12 sm:min-h-14 text-[0.8125rem] sm:text-sm font-medium text-theme-charcoal/75 hover:text-theme-charcoal aria-pressed:text-theme-charcoal aria-pressed:shadow-[inset_0_-2px_currentColor]"
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <span role="status" className="sr-only sm:not-sr-only text-xs text-theme-charcoal/75">
                            {visible.length} {visible.length === 1 ? 'entry' : 'entries'}
                        </span>
                    </div>
                )}
                <section aria-label="Field journal entries" className="border-y divide-y border-theme-charcoal/20 divide-theme-charcoal/20">
                    {visible.map(entry => <JournalRow key={entry._id} entry={entry} />)}
                    {!visible.length && <p className="py-10 text-theme-charcoal/80">No field notes are available yet.</p>}
                </section>
            </main>
            <GlobalFooter />
        </>
    );
}
