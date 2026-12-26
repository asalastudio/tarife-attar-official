import "./storefront.css";
import { Providers } from "@/components/Providers";
import { ChatLayoutWrapper } from "@/components/chat/ChatLayoutWrapper";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import "../globals.css";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className="house min-h-screen bg-theme-alabaster text-theme-charcoal antialiased font-sans overflow-x-hidden cursor-none"
    >
      <Providers>
        <ChatLayoutWrapper>
          <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-theme-alabaster focus:px-5 focus:py-3">
            Skip to content
          </a>
          <SiteHeader />
          {children}
        </ChatLayoutWrapper>
      </Providers>
    </div>
  );
}
