import { pageMetadata } from '@/lib/storefront-metadata';
import Link from "next/link";
import { GlobalFooter } from "@/components/navigation";

export const metadata = pageMetadata(
  '/archive',
  'The Archive',
  'Find the current name of a perfume oil or ask us about alternatives for a discontinued scent.'
);

export default function Page() {
  return (
    <>
      <main id="main-content" tabIndex={-1} className="service-note">
        <p className="caption">Tarifé Attär</p>
        <h1>The archive</h1>
        <p>Looking for an oil you remember? Check the list of former names first. For discontinued scents, we can help you find a similar blend.</p>
        <div>
          <Link href="/name-change">Find a former name</Link>
          <Link href="/support">Ask about a fragrance</Link>
        </div>
      </main>
      <GlobalFooter theme="light" />
    </>
  );
}
