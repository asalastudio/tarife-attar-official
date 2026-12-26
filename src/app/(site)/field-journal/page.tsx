import { pageMetadata } from '@/lib/storefront-metadata';
import { sanityFetch } from '@/sanity/lib/client';
import { allFieldJournalEntriesQuery } from '@/sanity/lib/queries';
import { FieldJournalClient, type FieldJournalEntry } from './FieldJournalClient';

export const metadata = pageMetadata(
  '/field-journal',
  'Field Journal',
  'Read about perfume oils, the raw materials they contain and the places they come from.'
);

export default async function FieldJournalPage() {
    const entries = await sanityFetch<FieldJournalEntry[]>({
        query: allFieldJournalEntriesQuery,
        tags: ['fieldJournal'],
        revalidate: 0,
    }) || [];

    return <FieldJournalClient entries={entries} />;
}
