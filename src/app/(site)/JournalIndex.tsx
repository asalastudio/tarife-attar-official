import { ArrowRight } from '@phosphor-icons/react';
import Image from 'next/image';
import Link from 'next/link';
import { urlForImage } from '@/sanity/lib/image';
import { GlobalFooter } from '@/components/navigation';
import { formatDate } from './field-journal/journalLabels';

export interface Story {
  _id: string;
  title: string;
  slug: { current: string };
  coverImage?: Parameters<typeof urlForImage>[0];
  publishedAt?: string;
  territory?: string;
  category?: string;
  excerpt?: string;
}

type Row = Story & {
  label: string;
  summary?: string;
  detail?: string;
};

interface IndexProps {
  title: string;
  description: string;
  path: '/field-journal' | '/journal';
  related: { href: string; label: string };
  filterBy: 'category' | 'territory';
  filters: { id: string; label: string }[];
  selected: string;
  onSelect: (value: string) => void;
  entries: Row[];
}

function JournalRow({ entry, path }: { entry: Row; path: string }) {
  const image = urlForImage(entry.coverImage);
  const separateDetails = path === '/field-journal';
  return (
    <article>
      <Link
        href={`${path}/${entry.slug.current}`}
        className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-4 py-6 sm:py-8 lg:grid-cols-[1fr_3fr_1.35fr_auto] lg:gap-x-8 xl:py-10"
      >
        <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs lg:col-span-1 lg:flex-col lg:items-start lg:gap-2">
          <span className="font-medium uppercase tracking-[0.1em] text-[#735330]">{entry.label}</span>
          {entry.publishedAt && (
            <time dateTime={entry.publishedAt} className="text-theme-charcoal/75">{formatDate(entry.publishedAt)}</time>
          )}
        </div>
        <div className={`flex min-w-0 items-center gap-4 sm:gap-6 ${separateDetails ? 'col-span-2 lg:col-span-1' : 'lg:col-span-2'}`}>
          {image && (
            <Image
              src={image.width(240).height(240).fit('crop').url()}
              width={96}
              height={96}
              alt=""
              className="w-16 shrink-0 sm:w-24"
            />
          )}
          <div className="min-w-0">
            <h2 className="font-serif text-[clamp(1.625rem,2.5vw,2.25rem)] leading-[1.12] tracking-tight group-hover:text-[#735330] transition-colors">
              {entry.title}
            </h2>
            {entry.summary && <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-theme-charcoal/80 text-pretty">{entry.summary}</p>}
            {!separateDetails && (entry.territory || entry.detail) && (
              <p className="mt-2 text-xs text-theme-charcoal/75">
                {[entry.territory && entry.territory.charAt(0).toUpperCase() + entry.territory.slice(1), entry.detail].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        </div>
        {separateDetails && (
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-theme-charcoal/75 lg:flex-col lg:gap-2">
            {entry.territory && <span className="uppercase tracking-[0.1em] font-medium text-theme-charcoal">{entry.territory}</span>}
            {entry.detail && <span className="leading-relaxed">{entry.detail}</span>}
          </div>
        )}
        <ArrowRight aria-hidden size={21} weight="light" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
      </Link>
    </article>
  );
}

export function JournalIndex({ title, description, path, related, filterBy, filters, selected, onSelect, entries }: IndexProps) {
  const available = filters.filter(({ id }) => entries.some(entry => entry[filterBy] === id));
  const active = available.some(({ id }) => id === selected) ? selected : 'all';
  const visible = active === 'all' ? entries : entries.filter(entry => entry[filterBy] === active);
  const allLabel = filterBy === 'territory' ? 'All territories' : 'All stories';

  return (
    <>
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1440px] px-5 sm:px-12 lg:px-16 xl:px-20 pt-10 md:pt-16 pb-16 lg:pb-24 font-sans text-theme-charcoal">
        <header className="flex flex-col gap-3 pb-6 md:flex-row md:items-end md:justify-between md:pb-10">
          <div>
            <h1 className="page-title">{title}</h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-theme-charcoal/80 text-pretty">{description}</p>
          </div>
          <Link href={related.href} className="inline-flex w-fit shrink-0 items-center gap-3 min-h-11 text-sm font-medium hover:underline underline-offset-4">
            {related.label} <ArrowRight aria-hidden size={17} />
          </Link>
        </header>
        {available.length > 0 && (
          <div className="flex items-center justify-between border-t border-theme-charcoal/20">
            <div role="group" aria-label={`Filter by ${filterBy}`} className="flex flex-wrap gap-x-3 min-[360px]:gap-x-5 sm:gap-x-10">
              {[{ id: 'all', label: allLabel }, ...available].map(({ id, label }) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={active === id}
                  onClick={() => onSelect(id)}
                  className="min-h-12 sm:min-h-14 text-xs min-[360px]:text-[0.8125rem] sm:text-sm font-medium text-theme-charcoal/75 hover:text-theme-charcoal aria-pressed:text-theme-charcoal aria-pressed:shadow-[inset_0_-2px_currentColor]"
                >
                  {label}
                </button>
              ))}
            </div>
            <span role="status" className="sr-only sm:not-sr-only shrink-0 text-xs text-theme-charcoal/75">
              {visible.length} {visible.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        )}
        <section aria-label={`${title} entries`} className="border-y divide-y border-theme-charcoal/20 divide-theme-charcoal/20">
          {visible.map(entry => <JournalRow key={entry._id} entry={entry} path={path} />)}
          {!visible.length && <p className="py-10 text-theme-charcoal/80">No entries are available yet.</p>}
        </section>
      </main>
      <GlobalFooter />
    </>
  );
}
