import Link from "next/link";
import type { ReactNode } from "react";

interface IntroProps {
  label: ReactNode;
  children: ReactNode;
  description: string;
  link?: { href: string; text: string };
}

export function PageIntro({ label, children, description, link }: IntroProps) {
  return (
    <div className="page-intro">
      <div>
        <p className="caption">{label}</p>
        <h1>{children}</h1>
      </div>
      <div className="intro-note">
        <p>{description}</p>
        {link && <Link href={link.href}>{link.text}</Link>}
      </div>
    </div>
  );
}
