import { Metadata } from 'next';
import { sanityFetch } from '@/sanity/lib/client';
import { allJournalEntriesQuery } from '@/sanity/lib/queries';
import { JournalClient } from './JournalClient';
import type { JournalEntry } from "./stories";

export const metadata: Metadata = {
  title: 'The Journal | Tarife Attär',
  description: 'Stories about the people, places and ingredients behind our fragrances.',
};

export default async function JournalPage() {
  const entries = await sanityFetch<JournalEntry[]>({
    query: allJournalEntriesQuery,
    tags: ['journal'],
    revalidate: 0,
  }) || [];

  return <JournalClient entries={entries} />;
}
