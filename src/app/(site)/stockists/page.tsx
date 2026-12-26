import Link from "next/link";
import { GlobalFooter } from "@/components/navigation";

export const metadata = { title: "Stockists" };

export default function Page() {
  return (
    <>
      <main className="service-note">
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
