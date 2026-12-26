import { pageMetadata } from '@/lib/storefront-metadata';
export const metadata = {
  ...pageMetadata(
    '/cart',
    'Your Satchel',
    'Review your selected fragrances, adjust quantities and proceed to checkout.'
  ),
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
