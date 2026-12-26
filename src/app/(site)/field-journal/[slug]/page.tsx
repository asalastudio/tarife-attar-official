import { pageMetadata } from '@/lib/storefront-metadata';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { sanityFetch } from '@/sanity/lib/client';
import { fieldJournalBySlugQuery, allFieldJournalEntriesQuery } from '@/sanity/lib/queries';
import { FieldJournalEntryClient, type FieldJournalEntry } from './FieldJournalEntryClient';

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const entry = await sanityFetch<FieldJournalEntry>({
        query: fieldJournalBySlugQuery,
        params: { slug },
        tags: ['fieldJournal'],
        revalidate: 0,
    });

    if (!entry) {
        return {
            title: 'Entry Not Found | Tarife Attär Field Journal',
        };
    }

    const title = (entry.seo?.metaTitle || entry.title).replace(/\s*\|\s*Tarif[eé] Att[aä]r$/i, '');
    const description = entry.seo?.metaDescription || entry.excerpt || 'A dispatch from the Tarife Attär field journal.';

    const meta = pageMetadata(`/field-journal/${slug}`, title, description);
    return {
        ...meta,
        keywords: entry.seo?.keywords,
        openGraph: {
            ...meta.openGraph,
            type: 'article',
            publishedTime: entry.publishedAt,
            authors: entry.author ? [entry.author] : undefined,
        },
        alternates: entry.seo?.canonicalUrl ? {
            canonical: entry.seo.canonicalUrl,
        } : meta.alternates,
    };
}

export async function generateStaticParams() {
    const entries = await sanityFetch<FieldJournalEntry[]>({
        query: allFieldJournalEntriesQuery,
        tags: ['fieldJournal'],
        revalidate: 0,
    });

    return (entries || []).map((entry) => ({
        slug: entry.slug.current,
    }));
}

export default async function FieldJournalEntryPage({ params }: PageProps) {
    const { slug } = await params;
    const entry = await sanityFetch<FieldJournalEntry>({
        query: fieldJournalBySlugQuery,
        params: { slug },
        tags: ['fieldJournal'],
        revalidate: 0,
    });

    if (!entry) {
        notFound();
    }

    return <FieldJournalEntryClient entry={entry} />;
}
