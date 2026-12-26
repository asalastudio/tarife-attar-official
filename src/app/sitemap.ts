import { storefront } from '@/lib/storefront-metadata';
import type { MetadataRoute } from 'next';
import { client } from '@/sanity/lib/client';
import { groq } from 'next-sanity';

const sitemapProductsQuery = groq`
  *[_type == "product" && !(_id in path("drafts.**"))] {
    "slug": slug.current,
    _updatedAt
  }
`;

const sitemapJournalQuery = groq`
  *[_type == "journalEntry" && !(_id in path("drafts.**"))] {
    "slug": slug.current,
    _updatedAt
  }
`;

const sitemapFieldJournalQuery = groq`
  *[_type == "fieldJournal" && !(_id in path("drafts.**"))] {
    "slug": slug.current,
    _updatedAt
  }
`;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = storefront;

  const [products, journalEntries, fieldJournalEntries] = await Promise.all([
    client.fetch<{ slug: string; _updatedAt: string }[]>(sitemapProductsQuery),
    client.fetch<{ slug: string; _updatedAt: string }[]>(sitemapJournalQuery),
    client.fetch<{ slug: string; _updatedAt: string }[]>(sitemapFieldJournalQuery),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    '/', '/atlas', '/relic', '/gift', '/consult', '/quiz', '/journal', '/field-journal',
    '/archive', '/name-change', '/stockists', '/faq', '/support', '/privacy',
  ].map(path => ({ url: new URL(path, baseUrl).href }));

  // Retired handles still have CMS documents, but redirect to the collection.
  const retired = new Set(['ancient', 'cairo', 'regatta', 'onyx', 'kalahari']);
  const productPages: MetadataRoute.Sitemap = (products || [])
    .filter((p) => p.slug && !retired.has(p.slug))
    .map((product) => ({
      url: `${baseUrl}/product/${product.slug}`,
      lastModified: new Date(product._updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  const journalPages: MetadataRoute.Sitemap = (journalEntries || [])
    .filter((j) => j.slug)
    .map((entry) => ({
      url: `${baseUrl}/journal/${entry.slug}`,
      lastModified: new Date(entry._updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));

  const fieldJournalPages: MetadataRoute.Sitemap = (fieldJournalEntries || [])
    .filter((f) => f.slug)
    .map((entry) => ({
      url: `${baseUrl}/field-journal/${entry.slug}`,
      lastModified: new Date(entry._updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));

  return [...staticPages, ...productPages, ...journalPages, ...fieldJournalPages];
}
