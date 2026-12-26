import { relicSizes } from "@/lib/shopify/relic-sizes";
import { cache } from "react";
import { relicAtmosphere } from "@/lib/relic-atmosphere";
import { storefront } from "@/lib/storefront-metadata";
import { sanityFetch } from "@/sanity/lib/client";
import { productBySlugQuery, placeholderImagesQuery, PlaceholderImagesQueryResult } from "@/sanity/lib/queries";
import { shareImageUrlFor, urlForImage } from "@/sanity/lib/image";
import { getProductOffers } from "@/lib/shopify/client";
import {
  SHARE_IMAGE,
  SHARE_PAD_COLOR,
  buildOffers,
  productKind,
  shopifyShareImageUrl,
  toShopifyProductGid,
} from "@/lib/product-structured-data";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "./ProductDetailClient";
import type { Metadata } from "next";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// The metadata and the page both need the live offers; fetch them once per request.
const getOffersFor = cache(async (shopifyProductId?: string | number | null) => {
  const gid = toShopifyProductGid(shopifyProductId);
  return gid ? getProductOffers(gid) : null;
});

// Keep share previews in sync with the visible image, including temporary art.
function productImages(product: any, featuredImageUrl?: string | null) {
  const atmosphere = relicAtmosphere(product);
  if (atmosphere) {
    const url = new URL(atmosphere.src, storefront).href;
    return { full: url, share: url, atmosphere };
  }
  if (product.mainImage) {
    const share = shareImageUrlFor(product.mainImage, { ...SHARE_IMAGE, bg: SHARE_PAD_COLOR });
    const full = urlForImage(product.mainImage)?.width(1600).url();
    if (share) return { share, full: full ?? share };
  }
  const shopifyUrl = product.shopifyPreviewImageUrl || product.shopifyImage || featuredImageUrl;
  if (!shopifyUrl) return null;
  try {
    return { share: shopifyShareImageUrl(shopifyUrl), full: shopifyUrl as string };
  } catch {
    return null;
  }
}

function buildScentDescription(product: any): string {
  const parts: string[] = [];
  if (product.title) parts.push(`${product.title} by Tarife Attar`);
  if (product.legacyName) parts.push(`formerly known as ${product.legacyName}`);

  const territory = product.atlasData?.atmosphere;
  if (territory) {
    const territoryNames: Record<string, string> = {
      ember: 'Ember (warm, spiced)',
      tidal: 'Tidal (fresh, marine)',
      petal: 'Petal (floral, green)',
      terra: 'Terra (woody, oud)',
    };
    parts.push(territoryNames[territory] || territory);
  }

  // Essential oils carry a patch-test warning, so they don't get the skin-safe line.
  parts.push(
    productKind(product.productFormat).applicator
      ? 'Concentrated perfume oil, glass wand applicator, alcohol-free, skin-safe, cruelty-free'
      : 'Pure essential oil, alcohol-free, cruelty-free',
  );
  return parts.join('. ') + '.';
}

function buildNotesString(notes: any): string {
  if (!notes) return '';
  const parts: string[] = [];
  if (notes.top?.length) parts.push(`Top: ${notes.top.join(', ')}`);
  if (notes.heart?.length) parts.push(`Heart: ${notes.heart.join(', ')}`);
  if (notes.base?.length) parts.push(`Base: ${notes.base.join(', ')}`);
  return parts.join(' | ');
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await sanityFetch<any>({
    query: productBySlugQuery,
    params: { slug },
    tags: [`product-${slug}`],
    revalidate: 60,
  });

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  const description = buildScentDescription(product);
  const notesStr = buildNotesString(product.notes);
  const metaDescription = notesStr
    ? `${description} ${notesStr}`.slice(0, 155)
    : description.slice(0, 155);

  const { noun } = productKind(product.productFormat);
  const title = product.legacyName
    ? `${product.title}: ${product.legacyName} ${noun}`
    : `${product.title} ${noun}`;

  const offers = await getOffersFor(product.shopifyProductId);
  const images = productImages(product, offers?.featuredImageUrl);
  const shareImage = images
    ? { url: images.share, ...(images.atmosphere
        ? { alt: images.atmosphere.alt }
        : { ...SHARE_IMAGE, alt: `${product.title} ${noun.toLowerCase()} by Tarife Attar` }) }
    : null;

  return {
    title,
    description: metaDescription,
    keywords: [
      'perfume oil',
      product.title?.toLowerCase(),
      product.legacyName?.toLowerCase(),
      'niche fragrance',
      'perfume oil applicator',
      'alcohol free perfume',
      product.atlasData?.atmosphere,
      'tarife attar',
      ...(product.notes?.top || []).map((n: string) => n.toLowerCase()),
      ...(product.notes?.heart || []).map((n: string) => n.toLowerCase()),
      ...(product.notes?.base || []).map((n: string) => n.toLowerCase()),
    ].filter(Boolean),
    // Price, stock and brand live in the Product JSON-LD, not og:type=product
    // tags: Next 14 rejects that og:type, metadata.other writes `name=` (which
    // Facebook ignores), and <meta> rendered by the page lands in <body>.
    openGraph: {
      title: `${product.title} ${noun} | Tarife Attar`,
      description: metaDescription,
      url: `https://www.tarifeattar.com/product/${slug}`,
      siteName: 'Tarife Attar',
      type: 'website',
      ...(shareImage ? { images: [shareImage] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.title} ${noun} | Tarife Attar`,
      description: metaDescription,
      ...(shareImage ? { images: [shareImage.url] } : {}),
    },
    alternates: {
      canonical: `https://www.tarifeattar.com/product/${slug}`,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, placeholderImages] = await Promise.all([
    sanityFetch<any>({
      query: productBySlugQuery,
      params: { slug },
      tags: [`product-${slug}`],
      revalidate: 0,
    }),
    sanityFetch<PlaceholderImagesQueryResult>({
      query: placeholderImagesQuery,
      tags: ["placeholder-images"],
      revalidate: 0,
    })
  ]);

  if (!product) {
    notFound();
  }

  // Build JSON-LD Product structured data from the live Shopify sizes and stock
  const notesStr = buildNotesString(product.notes);
  const kind = productKind(product.productFormat);
  const productName = `${product.title} ${kind.noun}`;
  const productUrl = `https://www.tarifeattar.com/product/${slug}`;
  const offers = await getOffersFor(product.shopifyProductId);
  const images = productImages(product, offers?.featuredImageUrl);
  // During a Shopify outage keep the product and photos, but omit unverified offers.
  const schemaOffers = offers?.variants.length
    ? buildOffers(offers.variants, { productName, url: productUrl, applicator: kind.applicator })
    : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productName,
    description: buildScentDescription(product),
    brand: {
      '@type': 'Brand',
      name: 'Tarife Attar',
    },
    category: kind.noun,
    url: productUrl,
    ...(images ? { image: Array.from(new Set([images.full, images.share])) } : {}),
    ...(schemaOffers.length ? { offers: schemaOffers } : {}),
    additionalProperty: [
      ...(product.sillage ? [{ '@type': 'PropertyValue', name: 'Sillage', value: product.sillage }] : []),
      ...(product.longevity ? [{ '@type': 'PropertyValue', name: 'Longevity', value: product.longevity }] : []),
      ...(product.season ? [{ '@type': 'PropertyValue', name: 'Season', value: product.season }] : []),
      ...(notesStr ? [{ '@type': 'PropertyValue', name: 'Fragrance Notes', value: notesStr }] : []),
      { '@type': 'PropertyValue', name: 'Format', value: kind.format },
      { '@type': 'PropertyValue', name: 'Alcohol Free', value: 'Yes' },
      { '@type': 'PropertyValue', name: 'Cruelty Free', value: 'Yes' },
      { '@type': 'PropertyValue', name: 'Phthalate Free', value: 'Yes' },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        key={slug}
        product={product as any}
        liveSizes={product.collectionType === 'relic' ? relicSizes(offers?.variants) : undefined}
        placeholderImages={placeholderImages}
      />
    </>
  );
}
