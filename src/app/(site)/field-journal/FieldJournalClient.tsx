"use client";

import { useState } from 'react';
import { JournalIndex, type Story } from '../JournalIndex';
import { categories, territories } from './journalLabels';

export interface FieldJournalEntry extends Story {
  subtitle?: string;
  locationName?: string;
}

export function FieldJournalClient({ entries }: { entries: FieldJournalEntry[] }) {
  const [selected, setSelected] = useState('all');
  return (
    <JournalIndex
      path="/field-journal"
      title="Field Journal"
      description="Notes on fragrance, raw materials and the places they come from."
      related={{ href: '/journal', label: 'Main Journal' }}
      filterBy="territory"
      filters={territories}
      selected={selected}
      onSelect={setSelected}
      entries={entries.map(entry => ({
        ...entry,
        label: categories[entry.category || ''] || 'Field note',
        summary: entry.subtitle || entry.excerpt,
        detail: entry.locationName,
      }))}
    />
  );
}
