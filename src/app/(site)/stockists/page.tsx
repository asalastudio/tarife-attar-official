import { pageMetadata } from '@/lib/storefront-metadata';
import Link from "next/link";
import { GlobalFooter } from "@/components/navigation";

export const metadata = pageMetadata(
  '/stockists',
  'Stockists',
  'Check retail availability and contact us about finding a fragrance near you.'
);

export default function Page() {
  return (
    <>
      <main id="main-content" tabIndex={-1} className="service-note">
        <p className="caption">Tarifé Attär</p>
        <h1>Stockists</h1>
        <p>We have no confirmed retail locations to list right now. Shop online or ask us about finding a fragrance near you.</p>
        <div>
          <Link href="/atlas">Shop perfume oils</Link>
          <Link href="/support">Contact us</Link>
        </div>
      </main>
      <GlobalFooter theme="light" />
    </>
  );
}
