import { Metadata } from 'next';
import { TerritoryQuizClient } from './TerritoryQuizClient';

export const metadata: Metadata = {
  title: 'Discover Your Territory | Tarife Attär',
  description: 'Answer five questions about the notes you enjoy to find a perfume oil.',
};

export default function QuizPage() {
  return <TerritoryQuizClient />;
}
