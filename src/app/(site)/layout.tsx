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
      className="house min-h-screen bg-theme-alabaster text-theme-charcoal antialiased font-serif overflow-x-hidden cursor-none"
    >
      <Providers>
        <ChatLayoutWrapper>
          <SiteHeader />
          {children}
        </ChatLayoutWrapper>
      </Providers>
    </div>
  );
}
