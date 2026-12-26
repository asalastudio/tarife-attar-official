"use client";

import { motion } from "framer-motion";
import { GlobalFooter } from "@/components/navigation";
import { PrivacyPreferencesButton } from "@/components/privacy/PrivacyPreferencesButton";

export default function PrivacyPage() {


  return (
    <div className="min-h-screen bg-theme-alabaster text-theme-charcoal flex flex-col">


      {/* Content */}
      <main id="main-content" tabIndex={-1} className="service flex-1 px-5 md:px-20 py-12 md:py-16">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl font-serif italic tracking-tighter leading-[0.9] mb-12">
              Privacy Policy
            </h1>

            <div className="prose prose-lg max-w-none font-serif">
              <section className="mb-12">
                <h2 className="text-2xl font-serif italic mb-4">Data Collection</h2>
                <p className="opacity-70 leading-relaxed">
                  Tarife Attär collects information needed to fulfill orders and provide requested
                  services. This can include contact and shipping information, cart contents,
                  territory preferences you submit, and campaign attribution when you permit
                  marketing measurement.
                </p>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-serif italic mb-4">Use of Information</h2>
                <p className="opacity-70 leading-relaxed">
                  We use this information to process orders, deliver requested guides or reminders,
                  communicate with people who opt into marketing, understand site performance, and
                  operate the archive. Service providers such as Shopify, Omnisend, and analytics
                  platforms process limited information for those purposes under their respective
                  terms and controls.
                </p>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-serif italic mb-4">Cookies</h2>
                <p className="opacity-70 leading-relaxed">
                  Essential browser storage supports cart and checkout functionality. Non-essential
                  analytics and marketing storage is controlled through our privacy preference
                  center and is used only when the corresponding permission is available.
                </p>
                <PrivacyPreferencesButton />
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-serif italic mb-4">Your Choices</h2>
                <p className="opacity-70 leading-relaxed">
                  You can review or change non-essential analytics and marketing preferences at any
                  time. Declining those categories does not disable the satchel, cart, or checkout,
                  although campaign measurement and personalized marketing will not run.
                </p>
              </section>

              <section className="mb-12">
                <h2 className="text-2xl font-serif italic mb-4">Contact</h2>
                <p className="opacity-70 leading-relaxed">
                  For privacy-related inquiries, contact us at{" "}
                  <a href="mailto:privacy@tarifeattar.com" className="text-theme-charcoal underline underline-offset-4">
                    privacy@tarifeattar.com
                  </a>
                </p>
              </section>
            </div>
          </motion.div>
        </div>
      </main>

      <GlobalFooter theme="dark" />
    </div>
  );
}
