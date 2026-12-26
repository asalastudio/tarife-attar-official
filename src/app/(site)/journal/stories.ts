import type { Story } from '../JournalIndex';

export const sections = [
  { id: 'field-notes', label: 'Field Notes' },
  { id: 'behind-the-blend', label: 'Behind the Blend' },
  { id: 'territory-spotlight', label: 'Territory Spotlight' },
  { id: 'collector-archives', label: 'Collector Archives' },
];

// The original five entries have no summary. Published excerpts take precedence.
const summaries: Record<string, string> = {
  'blog-article-siwa': 'The scent of an oasis at the edge of the desert.',
  'blog-article-sicily': 'Why a fragrance fades and how perfume oil wears on skin.',
  'blog-article-oman': 'How to choose a scent for someone else.',
  havana: 'A walk through Havana in 1958, from the Malecón to a shaded terrace.',
  'kashmiri-saffron': 'From the saffron fields of Kashmir to the stills of Kannauj.',
};

export interface JournalEntry extends Story {
  featured?: boolean;
  author?: string;
}

export function storyDetails(entry: JournalEntry) {
  const slug = entry.slug.current;
  const label = sections.find(section => section.id === entry.category)?.label;
  return {
    ...entry,
    title: summaries[slug] && entry.title === entry.title.toUpperCase()
      ? entry.title.toLowerCase().replace(/\b[a-z]/g, char => char.toUpperCase())
      : entry.title,
    label: label || (slug === 'blog-article-oman' ? 'Gift guide' : 'Journal'),
    summary: entry.excerpt || summaries[slug],
    detail: entry.author,
  };
}
