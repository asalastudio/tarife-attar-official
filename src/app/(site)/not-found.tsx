import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="service-note">
      <p className="caption">404</p>
      <h1>Page not found</h1>
      <p>Check the address or search for a fragrance by its former name.</p>
      <div>
        <Link href="/name-change">Find a fragrance</Link>
        <Link href="/">Return home</Link>
      </div>
    </main>
  );
}
