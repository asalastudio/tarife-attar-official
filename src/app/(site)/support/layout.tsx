import { pageMetadata } from '@/lib/storefront-metadata';
export const metadata = pageMetadata(
  '/support',
  'Contact Support',
  'Contact the Tarifé Attär team for help with an order, delivery or fragrance question.'
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
