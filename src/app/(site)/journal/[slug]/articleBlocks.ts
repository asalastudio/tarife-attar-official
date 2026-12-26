// Five early imports stored headings and list items as ordinary paragraphs.
// Scope repairs to their block keys and defer to any styles added by an editor.
export interface ArticleBlock {
  _key?: string;
  _type: string;
  style?: string;
  listItem?: string;
  children?: { text?: string; marks?: string[] }[];
}

const headings = new Set([
  'w9ti8i51qyx5', 'w9ti8i6bz9s2', '9ti8i615k0xx', // Siwa
  'w9szlbn1iq57', 'w9szlbn7qwl7', 'w9szlbndv7ea', // Sicily
  '9t28cf3ja1ud', '9t28cf41m748', '9t28cf4bkm5t', '9t28cf4lj8hy', '9t28cf4tq4x5', '9t28cf4xo3u1', // Oman
  '0111f61c9daa', '8d61002edc57', '61f47f7a92c5', // Havana
  '9t3uex57cb7f', '9t3uex5jd9tp', '9t3uex5vkf8w', // Kashmiri saffron
]);
const subheads = new Set(['w9ti8i6dsvrj', 'w9ti8i6nfs77', 'w9ti8i6x9gt4', '9t28cf3l2yxp']);
const bullets = new Set(['9t28cf3tuaww', '9t28cf3vvtsx', '9t28cf3xeklr', '9t28cf3zyjvj']);

export function articleBlocks(blocks: ArticleBlock[] = []): ArticleBlock[] {
  return blocks.flatMap(block => {
    const key = block._key;
    if (!key || block._type !== 'block' || block.style !== 'normal' || block.listItem) return [block];
    if (headings.has(key)) return [{ ...block, style: 'h2' }];
    if (subheads.has(key)) return [{ ...block, style: 'h3' }];
    if (bullets.has(key)) return [{ ...block, listItem: 'bullet', level: 1 }];

    // The Sicily import has an orphaned price and ends halfway through a sentence.
    const text = block.children?.length === 1 && block.children[0].text;
    if (key === 'w9szlbnbts85' && text === '$15') return [];
    if (key === 'w9szlbnjtj0n' && text && text.endsWith('facets of its character as')) {
      return [{ ...block, children: [{ ...block.children?.[0], text: text.slice(0, text.lastIndexOf('. ') + 1) }] }];
    }
    return [block];
  });
}
