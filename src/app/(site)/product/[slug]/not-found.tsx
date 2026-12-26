import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="service-note">
      <p className="caption">404</p>
      <h1>Fragrance not found</h1>
      <p>This listing is unavailable. If you have an older bottle, look up the name on its label.</p>
      <div>
        <Link href="/name-change">Find a renamed fragrance</Link>
        <Link href="/atlas">Browse the Atlas</Link>
      </div>
    </main>
  );
}
