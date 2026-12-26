// Temporary editorial art. A published product image always takes priority.
export function relicAtmosphere(product: {
  slug?: { current?: string };
  mainImage?: unknown;
  gallery?: unknown[];
  shopifyPreviewImageUrl?: string;
  shopifyImage?: string;
  museumExhibit?: { exhibitImage?: unknown };
}) {
  if (product.mainImage || product.gallery?.length || product.shopifyPreviewImageUrl ||
      product.shopifyImage || product.museumExhibit?.exhibitImage) return null;

  switch (product.slug?.current) {
    case 'majmua':
      return {
        src: '/images/majmua-atmosphere.jpg',
        alt: 'Rain on moss-covered roots and ferns in the morning light',
      };
    case 'mukhallat':
      return {
        src: '/images/mukhallat-atmosphere.jpg',
        alt: 'Red roses, marigolds and white blossoms swirling in dark water',
      };
    default:
      return null;
  }
}
