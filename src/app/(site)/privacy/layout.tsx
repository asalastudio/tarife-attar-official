import { pageMetadata } from '@/lib/storefront-metadata';
export const metadata = pageMetadata(
  '/privacy',
  'Privacy Policy',
  'Read how Tarifé Attär handles personal information and manage your privacy preferences.'
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
