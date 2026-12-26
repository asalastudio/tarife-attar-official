import { pageMetadata } from '@/lib/storefront-metadata';
import Link from 'next/link';
import { ConvexHttpClient } from 'convex/browser';
import { makeFunctionReference } from 'convex/server';
import { GlobalFooter } from '@/components/navigation';
import HelpDeskClient, { type HelpArticle } from './HelpDeskClient';

export const metadata = pageMetadata(
  '/help-desk',
  'Help Desk',
  'Find answers about fragrance care, shipping and returns, or contact our team about an order.'
);

export const dynamic = 'force-dynamic';

const brandBySlug = makeFunctionReference<'query', { slug: string }, { _id: string } | null>('brands:getBrandBySlug');
const published = makeFunctionReference<'query', { brandId: string }, HelpArticle[]>('knowledge:listPublished');

async function readArticles(): Promise<HelpArticle[]> {
  // Keep the storefront usable even when the public knowledge service is offline.
  const signal = AbortSignal.timeout(4500);
  const client = new ConvexHttpClient('https://admired-duck-737.convex.cloud', {
    fetch: (url, init) => fetch(url, { ...init, signal, cache: 'no-store' }),
  });
  const brand = await client.query(brandBySlug, { slug: 'tarife-attar' });
  if (!brand?._id) return [];
  const articles = await client.query(published, { brandId: brand._id });
  return articles.filter(a => typeof a.title === 'string' && typeof a.content === 'string')
    .map(({ _id, title, content, excerpt, tags, category }) => ({ _id, title, content, excerpt, tags, category }));
}

export default async function HelpDeskPage() {
  const articles = await readArticles().catch(() => []);
  if (articles.length) return <HelpDeskClient articles={articles} />;

  return (
    <>
      <main id="main-content" tabIndex={-1} className="service-note">
        <h1>Help desk</h1>
        <p>For shipping, returns and fragrance care, visit the FAQ. For help with an order, contact us directly.</p>
        <div>
          <Link href="/faq">Read the FAQ</Link>
          <Link href="/support">Contact support</Link>
        </div>
      </main>
      <GlobalFooter theme="light" />
    </>
  );
}
