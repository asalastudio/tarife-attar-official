"use client";

import { useSearchParams } from 'next/navigation';
import { JournalIndex } from '../JournalIndex';
import { sections, storyDetails, type JournalEntry } from './stories';

export function JournalClient({ entries }: { entries: JournalEntry[] }) {
  const search = useSearchParams();
  function selectCategory(value: string) {
    const url = new URL(window.location.href);
    if (value === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', value);
    window.history.replaceState(null, '', url);
  }

  return (
    <JournalIndex
      title="The Journal"
      description="Stories about the people, places and ingredients behind our fragrances."
      path="/journal"
      related={{ href: '/field-journal', label: 'Field Journal' }}
      filterBy="category"
      filters={sections}
      selected={search.get('category') || 'all'}
      onSelect={selectCategory}
      entries={entries.map(storyDetails).sort((a, b) => Number(!!b.featured) - Number(!!a.featured))}
    />
  );
}
