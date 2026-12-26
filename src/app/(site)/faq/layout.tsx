import { pageMetadata } from '@/lib/storefront-metadata';
export const metadata = pageMetadata(
  '/faq',
  'Frequently Asked Questions',
  'Find answers about shipping, returns, fragrance care, the four Atlas scent families and renamed perfume oils.'
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
