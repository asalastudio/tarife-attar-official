"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { InstagramLogo } from '@phosphor-icons/react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/social';

interface Props {
  theme?: 'light' | 'dark';
  hideQuiz?: boolean;
}

export const GlobalFooter: React.FC<Props> = ({ theme = 'dark', hideQuiz = false }) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionError, setSubscriptionError] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsSubmitting(true);
    setSubscriptionError(null);
    
    try {
      // Send to Omnisend via API
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          source: 'newsletter',
          marketingConsent: true,
        }),
      });

      if (!response.ok) {
        throw new Error('Newsletter signup failed.');
      }

      setIsSubscribed(true);
    } catch {
      setSubscriptionError(
        'We could not add you right now. Please check your connection and try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDark = theme === 'dark';
  const bgClass = isDark ? 'bg-theme-obsidian' : 'bg-theme-alabaster';
  const textClass = isDark ? 'text-theme-alabaster' : 'text-theme-charcoal';
  const borderClass = isDark ? 'border-white/5' : 'border-theme-charcoal/5';
  const hoverClass = isDark ? 'hover:opacity-100' : 'hover:opacity-100';

  const navigationLinks = [
    { label: 'Home', href: '/' },
    { label: 'Atlas Collection', href: '/atlas' },
    { label: 'The Relic', href: '/relic' },
    { label: 'Gift Sets', href: '/gift' },
    ...(!hideQuiz ? [{ label: 'Fragrance quiz', href: '/quiz' }] : []),
  ];

  const utilityLinks = [
    { label: 'Journal', href: '/journal' },
    { label: 'Archive', href: '/archive' },
    { label: 'Stockists', href: '/stockists' },
    { label: 'Shipping & returns', href: '/faq' },
    { label: 'Contact us', href: '/support' },
    { label: 'Privacy', href: '/privacy' },
  ];

  return (
    <footer className={`w-full ${bgClass} ${textClass} pt-16 md:pt-24 pb-12 px-6 md:px-12 xl:px-24 overflow-hidden border-t ${borderClass}`}>
      <div className="max-w-[1800px] mx-auto">
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-12 lg:gap-8 xl:gap-16 2xl:gap-24 items-start">
          
          {/* Brand Identity Section */}
          <div className="lg:col-span-5 space-y-8 md:space-y-10 w-full">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex flex-col"
            >
              <h2
                className="text-2xl sm:text-3xl md:text-4xl tracking-[0.18em] md:tracking-[0.22em] uppercase font-semibold leading-none mb-2"
                style={{ fontFamily: "var(--house-display), Georgia, serif" }}
              >
                TARIFÉ ATTÄR
              </h2>
              <span className="text-[9px] md:text-[10px] font-mono tracking-[0.4em] md:tracking-[0.6em] uppercase opacity-70">
                Modern Apothecary
              </span>
            </motion.div>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-sans text-base opacity-70 leading-relaxed max-w-sm"
            >
              Perfume oils, rare attars and gift sets.
            </motion.p>
            
            {/* Quiz CTA - Only for Atlas pages */}
            {!hideQuiz && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
              >
                <Link 
                  href="/quiz"
                  className={`group inline-flex flex-wrap items-center gap-x-3 gap-y-1 min-h-11 py-2.5 px-5 border ${isDark ? 'border-theme-gold/30 hover:border-theme-gold hover:bg-theme-gold/10' : 'border-theme-charcoal/20 hover:border-theme-charcoal hover:bg-theme-charcoal/5'} transition-all duration-300`}
                >
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.15em] opacity-80 group-hover:opacity-100">
                    Not sure where to start?
                  </span>
                  <span className={`font-mono text-[10px] sm:text-xs uppercase tracking-[0.15em] ${isDark ? 'text-theme-gold' : 'text-theme-charcoal'} font-medium`}>
                    Take the Quiz →
                  </span>
                </Link>
              </motion.div>
            )}
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="flex flex-wrap gap-x-6 md:gap-x-8 font-mono text-[9px] uppercase tracking-widest opacity-70"
            >
              {utilityLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href} 
                  className={`${hoverClass} inline-flex items-center min-h-11 transition-opacity duration-300`}
                >
                  {link.label}
                </Link>
              ))}
            </motion.div>
          </div>

          {/* Navigation Links */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-3 space-y-6 md:space-y-8 w-full"
          >
            <h3 className="font-mono text-[9px] md:text-[10px] uppercase tracking-[0.4em] opacity-70">
              Navigation
            </h3>
            <ul className="space-y-1 md:space-y-2 font-sans text-sm opacity-80">
              {navigationLinks.map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href} 
                    className={`${hoverClass} hover:underline underline-offset-4 transition-colors duration-300 inline-flex items-center min-h-11`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Newsletter */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-4 space-y-6 md:space-y-8 w-full"
          >
            <h3 className="font-mono text-[9px] md:text-[10px] uppercase tracking-[0.4em] opacity-70">
              Letters from Tarifé Attär
            </h3>
            <div className="space-y-6">
              <p className="font-sans text-sm leading-relaxed opacity-70">
                Occasional emails about new oils and restocks.
              </p>
              
              {isSubscribed ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-4 font-mono text-[10px] uppercase tracking-widest text-theme-gold"
                >
                  ✓ Welcome to the Atlas. Check your inbox
                </motion.div>
              ) : (
                <form onSubmit={handleSubscribe} className="w-full space-y-4">
                  <input 
                    type="email"
                    aria-label="Newsletter email address"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    required
                    className={`w-full bg-transparent border-b ${isDark ? 'border-white/20 focus:border-white' : 'border-theme-charcoal/20 focus:border-theme-charcoal'} py-4 font-sans text-base outline-none transition-colors placeholder:opacity-60 placeholder:normal-case placeholder:tracking-normal`}
                  />
                  {subscriptionError && (
                    <p role="alert" className="font-sans text-sm text-red-400">
                      {subscriptionError}
                    </p>
                  )}
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full min-h-12 py-3 font-mono text-[10px] uppercase tracking-[0.2em] transition-all ${isDark ? 'bg-theme-gold/90 text-theme-obsidian hover:bg-theme-gold' : 'bg-theme-charcoal text-theme-alabaster hover:bg-theme-charcoal/90'} disabled:opacity-50`}
                  >
                    {isSubmitting ? 'Joining...' : 'Join the Journey'}
                  </button>
                </form>
              )}

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 min-h-11 font-mono text-[10px] uppercase tracking-[0.2em] opacity-80 ${hoverClass} transition-opacity duration-300`}
              >
                <InstagramLogo weight="light" className="w-5 h-5" aria-hidden="true" />
                <span>
                  Instagram <span className="normal-case tracking-normal">@{INSTAGRAM_HANDLE}</span>
                </span>
              </a>
            </div>
          </motion.div>
        </div>

        <div className={`mt-12 pt-6 border-t ${borderClass} flex flex-wrap items-center justify-between gap-5 font-sans text-sm`}>
          <span>© {new Date().getFullYear()} Tarifé Attär</span>
          <Link href="/name-change" className="underline underline-offset-4">Find a renamed fragrance</Link>
        </div>
      </div>
    </footer>
  );
};
