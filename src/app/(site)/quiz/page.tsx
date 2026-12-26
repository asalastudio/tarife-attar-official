import { pageMetadata } from '@/lib/storefront-metadata';
import { TerritoryQuizClient } from './TerritoryQuizClient';

export const metadata = pageMetadata(
  '/quiz',
  'Fragrance Quiz',
  'Answer five questions about the notes you enjoy to find a perfume oil.'
);

export default function QuizPage() {
  return <TerritoryQuizClient />;
}
