import { pageMetadata } from '@/lib/storefront-metadata';
import { handles } from '@/lib/quiz/guide';
import { getFeaturedAvailability } from '@/lib/shopify/client';
import { TerritoryQuizClient } from './TerritoryQuizClient';

export const metadata = pageMetadata(
  '/quiz',
  'Fragrance Quiz',
  'Answer five questions about the notes you enjoy to find a perfume oil.'
);

export default async function QuizPage() {
  // A stock outage should never block the quiz or recommend a sold-out oil.
  const stock = await getFeaturedAvailability(handles).catch(() => []);
  const available = stock.filter(oil => oil.availableForSale && Number.isFinite(oil.price))
    .map(oil => oil.handle);
  return <TerritoryQuizClient available={available} />;
}
