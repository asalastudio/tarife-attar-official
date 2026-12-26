"use client";

import { ReactNode } from "react";
import {
  AnalyticsProvider,
  AttributionProvider,
  PrivacyProvider,
  ShopifyCartProvider,
  WishlistProvider,
} from "@/context";
import { CompassProvider } from "@/components/navigation/CompassProvider";
import { ChatProvider } from "@/context/ChatContext";
import { IntroProvider } from "@/context/IntroContext";
import { OverlayProvider } from "@/context/OverlayContext";
import { ElevenLabsVoiceWidget } from "@/components/voice/ElevenLabsVoiceWidget";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <PrivacyProvider>
      <AttributionProvider>
        <AnalyticsProvider>
          <ChatProvider>
            <IntroProvider>
              <OverlayProvider>
                <ShopifyCartProvider>
                  <WishlistProvider>
                    <CompassProvider>
                      {children}
                      <ElevenLabsVoiceWidget />
                    </CompassProvider>
                  </WishlistProvider>
                </ShopifyCartProvider>
              </OverlayProvider>
            </IntroProvider>
          </ChatProvider>
        </AnalyticsProvider>
      </AttributionProvider>
    </PrivacyProvider>
  );
}
