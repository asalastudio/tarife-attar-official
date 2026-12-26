"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CaretDown, MagnifyingGlass, BookOpen, Tag } from "@phosphor-icons/react";
import { GlobalFooter } from "@/components/navigation";
import { useQuery } from "convex/react";
import React from "react";

const BRAND_SLUG = "tarife-attar";

function AccordionItem({
  title,
  content,
  category,
  isOpen,
  onToggle,
  index,
}: {
  title: string;
  content: string;
  category?: string;
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.08 * index }}
      className="border-b border-theme-charcoal/5"
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between py-6 md:py-8 text-left group"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-4">
          <span
            className={`transition-colors duration-300 ${
              isOpen ? "text-theme-gold" : "text-theme-industrial"
            }`}
          >
            <BookOpen weight="thin" className="w-4 h-4" />
          </span>
          <div>
            <h2
              className={`text-xl md:text-2xl font-serif italic tracking-tight transition-colors duration-300 ${
                isOpen ? "text-theme-charcoal" : "text-theme-charcoal/70"
              }`}
            >
              {title}
            </h2>
            {category && (
              <span className="inline-flex items-center gap-1 mt-1 font-mono text-[9px] uppercase tracking-[0.2em] opacity-40">
                <Tag weight="thin" className="w-3 h-3" />
                {category}
              </span>
            )}
          </div>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.4, ease: [0.85, 0, 0.15, 1] }}
          className={`transition-colors duration-300 shrink-0 ${
            isOpen ? "text-theme-gold" : "text-theme-industrial"
          }`}
        >
          <CaretDown weight="thin" className="w-5 h-5" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.85, 0, 0.15, 1] }}
            className="overflow-hidden"
          >
            <div className="pl-8 md:pl-10 pb-8 pr-4 font-serif text-theme-charcoal/90 leading-relaxed text-lg whitespace-pre-wrap">
              {content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function HelpDeskPage() {
  const router = useRouter();
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const brand = useQuery("brands:getBrandBySlug" as any, { slug: BRAND_SLUG });
  const brandId = brand?._id;

  const articles = useQuery(
    "knowledge:listPublished" as any,
    brandId ? { brandId } : "skip"
  );

  const [delayed, setDelayed] = useState(false);
  useEffect(() => {
    if (articles !== undefined) return;
    const timer = window.setTimeout(() => setDelayed(true), 5000);
    return () => window.clearTimeout(timer);
  }, [articles]);

  const categories = useQuery(
    "knowledge:getCategories" as any,
    brandId ? { brandId } : "skip"
  );

  const toggleSection = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const dynamicArticles: any[] = Array.isArray(articles) ? articles : [];

  const filteredArticles = useMemo(() => {
    let result = dynamicArticles;

    if (activeCategory) {
      result = result.filter((a) => a.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.title?.toLowerCase().includes(q) ||
          a.content?.toLowerCase().includes(q) ||
          a.excerpt?.toLowerCase().includes(q) ||
          a.tags?.some((t: string) => t.toLowerCase().includes(q))
      );
    }

    return result;
  }, [dynamicArticles, activeCategory, searchQuery]);

  const categoryList: any[] = Array.isArray(categories) ? categories : [];

  return (
    <div className="min-h-screen bg-theme-alabaster text-theme-charcoal flex flex-col">


      {/* Content */}
      <main className="service flex-1 px-5 md:px-20 py-12 md:py-16 pb-32">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-9"
          >
            <h1 className="text-4xl md:text-6xl font-serif italic tracking-tighter leading-[0.9] mb-4">
              Help desk
            </h1>
            <p className="text-sm font-mono uppercase tracking-[0.3em] opacity-60 flex items-center gap-2">

              Fragrances, ingredients and orders
            </p>
          </motion.div>

          {/* Search Box */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="relative mb-8"
          >
            <MagnifyingGlass weight="thin" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
            <input
              type="text"
              aria-label="Search the help desk" placeholder="Search our articles"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-theme-charcoal/10 pl-12 pr-4 py-4 font-serif text-lg placeholder:text-theme-charcoal/40 focus:outline-none focus:border-theme-gold focus:ring-1 focus:ring-theme-gold/30 rounded-sm shadow-sm transition-all"
            />
          </motion.div>

          {/* Category Filters */}
          {categoryList.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex flex-wrap gap-2 mb-12"
            >
              <button
                onClick={() => setActiveCategory(null)}
                className={`px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] border transition-all duration-300 ${
                  !activeCategory
                    ? "bg-theme-charcoal text-theme-alabaster border-theme-charcoal"
                    : "border-theme-charcoal/15 text-theme-charcoal/60 hover:border-theme-charcoal/40"
                }`}
              >
                All
              </button>
              {categoryList.map((cat: any) => (
                <button
                  key={cat.category}
                  onClick={() => setActiveCategory(cat.category)}
                  className={`px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] border transition-all duration-300 ${
                    activeCategory === cat.category
                      ? "bg-theme-charcoal text-theme-alabaster border-theme-charcoal"
                      : "border-theme-charcoal/15 text-theme-charcoal/60 hover:border-theme-charcoal/40"
                  }`}
                >
                  {cat.category} ({cat.count})
                </button>
              ))}
            </motion.div>
          )}

          {/* Live Dynamic Accordion List */}
          <div className="border-t border-theme-charcoal/5 min-h-[300px]">
            {articles === undefined && !delayed ? (
              <div className="py-20 text-center flex flex-col items-center justify-center opacity-50 animate-pulse">

                <p className="font-mono text-xs uppercase tracking-widest text-theme-charcoal">Loading articles…</p>
              </div>
            ) : dynamicArticles.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center justify-center opacity-60">
                <BookOpen weight="thin" className="w-10 h-10 mb-4 opacity-20" />
                <p className="font-serif text-xl italic mb-2">{articles === undefined ? 'Articles are taking longer than usual.' : 'No articles are available yet.'}</p>
                <p className="text-sm font-mono opacity-60 uppercase tracking-widest max-w-sm leading-relaxed mx-auto">
                  Try the FAQ or <a href="/support" className="underline">contact us</a> about your order.
                </p>
              </div>
            ) : filteredArticles.length > 0 ? (
              filteredArticles.map((article, index) => (
                <AccordionItem
                  key={article._id || index}
                  title={article.title}
                  content={article.content}
                  category={article.category}
                  isOpen={openSections.has(article._id || String(index))}
                  onToggle={() => toggleSection(article._id || String(index))}
                  index={index}
                />
              ))
            ) : (
              <div className="py-20 text-center flex flex-col items-center justify-center opacity-60">
                <p className="font-serif text-2xl italic mb-2">No records found contextually.</p>
                <p className="text-sm font-mono opacity-60 uppercase tracking-widest">Adjust your search parameters.</p>
              </div>
            )}
          </div>
          
          {/* Fallback to static FAQ guidance */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-20 text-center pt-10 border-t border-theme-charcoal/5"
          >
            <p className="font-serif text-2xl italic opacity-80 mb-6">
              Looking for shipping or return information?
            </p>
            <button
              onClick={() => router.push("/faq")}
              className="inline-flex items-center gap-3 px-8 py-4 border border-theme-charcoal/30 font-mono text-xs font-semibold uppercase tracking-[0.3em] hover:bg-theme-charcoal hover:text-theme-alabaster transition-all duration-500"
            >
              Read the FAQ
            </button>
          </motion.div>

        </div>
      </main>

      <GlobalFooter theme="light" />
    </div>
  );
}
