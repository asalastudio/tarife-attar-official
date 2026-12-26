import type { Metadata } from 'next';

export const storefront = 'https://www.tarifeattar.com';

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, storefront).href;
  const shareTitle = `${title} | Tarifé Attär`;
  return {
    title: { absolute: shareTitle },
    description,
    alternates: { canonical: url },
    openGraph: { title: shareTitle, description, url, siteName: 'Tarifé Attär', type: 'website' },
    twitter: { card: 'summary', title: shareTitle, description },
  };
}
