import { pageMetadata } from '@/lib/storefront-metadata';
export const metadata = pageMetadata(
  '/name-change',
  'Find a Renamed Fragrance',
  'Search for the name on your bottle, a perfume oil or a scent note to find the matching fragrance in the Atlas.'
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
