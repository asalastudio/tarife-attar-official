type Size = '3ml' | '6ml' | '12ml';

// Only replace the single CMS variant when Shopify has an unambiguous size run.
export function relicSizes(variants?: { id: string; title: string }[]) {
  if (!variants || variants.length < 2) return;
  const sizes: Partial<Record<Size, string>> = {};
  for (const { id, title } of variants) {
    const size = title.toLowerCase().replace(/\s/g, '');
    if (size !== '3ml' && size !== '6ml' && size !== '12ml') return;
    if (!id?.startsWith('gid://shopify/ProductVariant/') || sizes[size]) return;
    sizes[size] = id;
  }
  return sizes;
}
