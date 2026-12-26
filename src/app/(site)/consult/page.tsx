import { pageMetadata } from '@/lib/storefront-metadata';
import Link from "next/link";
import { GlobalFooter } from "@/components/navigation";

export const metadata = pageMetadata(
  '/consult',
  'Private Consultation',
  'Tell us about a note you love or a fragrance you have worn and we will help you choose a perfume oil.'
);

export default function Page() {
  return (
    <>
      <main id="main-content" tabIndex={-1} className="service-note">
        <p className="caption">Tarifé Attär</p>
        <h1>Private consultation</h1>
        <p>Tell us which oils you’ve worn, a note you love or one you prefer to avoid. We’ll help you narrow the choice.</p>
        <div>
          <Link href="mailto:consult@tarifeattar.com">Email us</Link>
          <Link href="/quiz">Try the fragrance quiz</Link>
        </div>
      </main>
      <GlobalFooter theme="light" />
    </>
  );
}
