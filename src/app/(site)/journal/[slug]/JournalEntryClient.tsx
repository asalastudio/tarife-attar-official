"use client";

import Image from 'next/image';
import Link from 'next/link';
import { urlForImage } from '@/sanity/lib/image';
import { JournalArticle } from '../../JournalArticle';
import { storyDetails, type JournalEntry } from '../stories';
import { articleBlocks, type ArticleBlock } from './articleBlocks';

export interface JournalArticleEntry extends JournalEntry {
  content?: ArticleBlock[];
  seoDescription?: string;
  relatedProducts?: {
    _id: string;
    slug: { current: string };
    title: string;
    mainImage?: Parameters<typeof urlForImage>[0];
    collectionType?: string;
    price?: number;
  }[];
}

export function JournalEntryClient({ entry }: { entry: JournalArticleEntry }) {
  const story = storyDetails(entry);
  return (
    <JournalArticle
      journal="Journal"
      category={story.label}
      entry={{
        ...story,
        body: articleBlocks(entry.content),
        expeditionData: { territory: story.territory },
      }}
    >
      {/* Related Products */}
      {entry.relatedProducts && entry.relatedProducts.length > 0 && (
        <div className="py-12 border-t border-theme-charcoal/10">
          <h3 className="font-sans font-medium text-xs uppercase tracking-[0.1em] text-theme-charcoal/80 mb-6">
            Featured in This Story
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {entry.relatedProducts.map((product) => (
              <Link
                key={product._id}
                href={`/product/${product.slug?.current}`}
                className="group"
              >
                <div className="relative aspect-square rounded-lg overflow-hidden bg-theme-charcoal/5 mb-3">
                  {product.mainImage ? (
                    <Image
                      src={urlForImage(product.mainImage)?.width(400)?.height(400)?.url() || ''}
                      alt={product.title || 'Product image'}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="font-mono text-[8px] uppercase tracking-widest opacity-20">
                        {product.collectionType}
                      </span>
                    </div>
                  )}
                </div>
                <h4 className="font-serif text-sm group-hover:text-[#735330] transition-colors">
                  {product.title}
                </h4>
                {product.price && (
                  <span className="font-sans text-sm text-theme-charcoal/80">
                    ${product.price}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </JournalArticle>
  );
}
