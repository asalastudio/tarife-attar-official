"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useChat } from "@/context/ChatContext";
import { useModalFocus } from "@/Hooks/useModalFocus";
import { Sparkle, X, ArrowRight, CircleNotch, Compass, Drop, Palette, Package, ArrowsClockwise, EnvelopeSimple } from "@phosphor-icons/react";

const QUICK_CHIPS = [
  {
    label: "Help me find a scent",
    message: "I'm looking for a fragrance but I'm not sure where to start. Can you help me find something based on what I like?",
    icon: Compass,
  },
  {
    label: "What are the territories?",
    message: "Can you explain the four territories and what kind of scents are in each one?",
    icon: Palette,
  },
  {
    label: "How do I apply perfume oil?",
    message: "How should I apply your perfume oils for the best experience?",
    icon: Drop,
  },
  {
    label: "Shipping & returns",
    message: "What are your shipping options and return policy?",
    icon: Package,
  },
  {
    label: "Find my fragrance’s new name",
    message: "I used to buy from you but the names have changed. Can you help me find my old favorite fragrance under its new name?",
    icon: ArrowsClockwise,
  },
];

const WELCOME_MESSAGE = `Welcome. I am your guide through the Tarife Attar archive, a living collection of rare and artisan perfume oils organized by territory and memory.

I can help you discover a fragrance, navigate the new Atlas names, answer questions about your order, or explain how our oils are crafted.

Where shall we begin?`;

export function ChatPanel() {
  const { isChatOpen, toggleChat, closeChat } = useChat();
  const [message, setMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Full screen on phones, so modal there; the 400px desktop sidebar stays
  // non-modal and leaves the page usable beside it.
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useModalFocus(isChatOpen && isPhone, panelRef, closeChat);

  const [localMessages, setLocalMessages] = useState<{role: "user" | "assistant", content: string}[]>([
    { role: "assistant", content: WELCOME_MESSAGE }
  ]);

  const [isSending, setIsSending] = useState(false);
  const [chipsUsed, setChipsUsed] = useState(false);

  // Handoff to a person: files a support ticket with the transcript attached.
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [handoff, setHandoff] = useState({ name: "", email: "", orderNumber: "", message: "" });
  const [handoffState, setHandoffState] = useState<"idle" | "sending" | "error">("idle");

  const openHandoff = () => {
    const lastUser = [...localMessages].reverse().find((m) => m.role === "user")?.content || "";
    setHandoff((prev) => ({ ...prev, message: prev.message || lastUser }));
    setHandoffState("idle");
    setHandoffOpen(true);
    scrollToBottom();
  };

  const submitHandoff = async () => {
    if (!handoff.name.trim() || !handoff.email.trim() || !handoff.message.trim()) {
      setHandoffState("error");
      return;
    }
    setHandoffState("sending");
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: handoff.name.trim(),
          email: handoff.email.trim(),
          orderNumber: handoff.orderNumber.trim() || undefined,
          message: handoff.message.trim(),
          inquiryType: handoff.orderNumber.trim() ? "Order Status" : "Other",
          platform: "Website",
          channel: "concierge",
          sourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
          transcript: localMessages
            .slice(1)
            .filter((m) => m.content && m.content.trim())
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      if (!res.ok) throw new Error("Support request failed");
      const data = await res.json().catch(() => ({}));
      if (data?.stored !== true || !data?.ticketNumber) throw new Error("Ticket not confirmed");
      const ref = data.ticketNumber;
      setLocalMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Your message is with the team. Reference ${ref}. A person will reply to ${handoff.email.trim()}.`,
        },
      ]);
      setHandoffOpen(false);
      setHandoff({ name: "", email: "", orderNumber: "", message: "" });
      setHandoffState("idle");
      scrollToBottom();
    } catch (e) {
      console.error("Handoff error:", e);
      setHandoffState("error");
    }
  };

  const showChips = !chipsUsed && localMessages.length === 1;

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    });
  };

  useEffect(() => {
    if (isChatOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 500);
      return () => clearTimeout(timer);
    }
  }, [isChatOpen]);

  const handleSend = async (content?: string) => {
    const text = (content || message).trim();
    if (!text) return;

    setLocalMessages((prev) => [...prev, { role: "user", content: text }]);
    setMessage("");
    setChipsUsed(true);
    setIsSending(true);
    scrollToBottom();

    try {
      const currentMessages = [...localMessages, { role: "user" as const, content: text }];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: currentMessages }),
      });

      if (!response.ok) throw new Error('Failed to fetch response');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error('No reader available');

      setLocalMessages((prev) => [...prev, { role: "assistant", content: "" }]);
      scrollToBottom();

      let assistantMessage = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        assistantMessage += chunk;

        setLocalMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1].content = assistantMessage;
          return updated;
        });
        scrollToBottom();
      }

      if (!assistantMessage.trim()) {
        throw new Error('Empty response from concierge');
      }

    } catch (e) {
      console.error("Chat error:", e);
      const fallback = "I'm momentarily unavailable. You can leave a message for the team below and a person will reply by email.";
      setHandoffOpen(true);
      setLocalMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant" && !last.content.trim()) {
          return [...prev.slice(0, -1), { role: "assistant", content: fallback }];
        }
        return [...prev, { role: "assistant", content: fallback }];
      });
    } finally {
      setIsSending(false);
      scrollToBottom();
    }
  };

  return (
    <motion.div
      ref={panelRef}
      role={isChatOpen ? "dialog" : undefined}
      aria-label={isChatOpen ? "Concierge" : undefined}
      aria-modal={isPhone && isChatOpen ? true : undefined}
      initial={false}
      animate={{ x: isChatOpen ? 0 : "100%" }}
      transition={{ duration: 0.5, ease: [0.85, 0, 0.15, 1] }}
      className="fixed top-0 right-0 bottom-0 w-full md:w-[400px] bg-theme-alabaster border-l border-theme-charcoal/10 shadow-2xl z-50 flex flex-col pt-[env(safe-area-inset-top)]"
    >
      {/* ─── Protruding Tab (desktop; phones open the concierge from the menu
           or the compass, so nothing floats over page content) ─── */}
      <motion.button
        animate={{ opacity: isChatOpen ? 0 : 1, x: isChatOpen ? 20 : 0 }}
        transition={{ duration: 0.3 }}
        onClick={toggleChat}
        disabled={isChatOpen}
        aria-hidden={isChatOpen}
        aria-label="Open the concierge"
        className={`absolute top-1/2 -translate-y-1/2 -left-12 hidden md:flex flex-col items-center justify-center w-12 py-6 bg-theme-charcoal text-theme-alabaster rounded-l-md hover:w-14 hover:-left-14 transition-all shadow-xl group border border-r-0 border-theme-charcoal/20 ${
          isChatOpen ? "pointer-events-none" : "cursor-pointer"
        }`}
      >
        <span className="[writing-mode:vertical-lr] rotate-180 font-mono text-[10px] uppercase tracking-[0.4em] font-bold group-hover:tracking-[0.6em] transition-all">
          Concierge
        </span>
      </motion.button>

      <div
        className="contents"
        aria-hidden={!isChatOpen}
        ref={node => { if (node) node.inert = !isChatOpen; }}
      >
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between p-6 border-b border-theme-charcoal/5 bg-white/40 backdrop-blur-md shrink-0">
        <div>
          <h2 className="text-2xl font-serif tracking-tight text-theme-charcoal flex items-center gap-2">
            <Sparkle weight="thin" className="w-4 h-4 text-theme-gold" />
            The Guide
          </h2>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-theme-charcoal/75 mt-1">
            Tarife Attar Concierge
          </p>
        </div>
        <button
          onClick={closeChat}
          className="w-11 h-11 -mr-2 flex items-center justify-center hover:bg-theme-charcoal/5 rounded-full transition-colors"
          aria-label="Close the concierge"
        >
          <X weight="thin" className="w-5 h-5 opacity-60 hover:opacity-100" />
        </button>
      </div>

      {/* ─── Chat Stream ─── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
        {localMessages.map((msg: any, i: number) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i === 0 ? 0.2 : 0 }}
            className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
          >
            {msg.role === "assistant" ? (
              <div className="w-7 h-7 rounded-full bg-theme-charcoal text-theme-gold flex items-center justify-center shrink-0 mt-1">
                <Sparkle weight="thin" className="w-3.5 h-3.5" />
              </div>
            ) : (
              <div className="w-7 h-7 rounded-full bg-theme-charcoal/10 text-theme-charcoal flex items-center justify-center shrink-0 font-sans text-[10px] mt-1">
                You
              </div>
            )}
            <div
              className={`text-base md:text-sm font-sans leading-relaxed text-theme-charcoal/90 px-4 py-3 max-w-[85%] ${
                msg.role === "assistant"
                  ? "bg-white border border-theme-charcoal/8 rounded-2xl rounded-tl-sm shadow-sm"
                  : "bg-theme-charcoal/[0.04] border border-theme-charcoal/8 rounded-2xl rounded-tr-sm"
              }`}
            >
              {msg.content ? msg.content.split('\n').map((line: string, j: number) => (
                <React.Fragment key={j}>
                  {line}
                  {j < msg.content.split('\n').length - 1 && <br/>}
                </React.Fragment>
              )) : (
                <span className="flex items-center gap-2 text-theme-charcoal/40 italic text-xs">
                  <CircleNotch weight="thin" className="w-3 h-3 animate-spin" />
                  Composing...
                </span>
              )}
            </div>
          </motion.div>
        ))}

        {/* ─── Quick-Action Chips ─── */}
        <AnimatePresence>
          {showChips && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="mt-2 flex flex-col gap-2"
            >
              <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-theme-charcoal/75 mb-1">
                Common starting points
              </p>
              {QUICK_CHIPS.map((chip) => {
                const Icon = chip.icon;
                return (
                  <button
                    key={chip.label}
                    onClick={() => handleSend(chip.message)}
                    disabled={isSending}
                    className="group flex items-center gap-3 text-left px-4 py-3 bg-white border border-theme-charcoal/8 rounded-xl hover:border-theme-gold/40 hover:shadow-sm transition-all duration-300 disabled:opacity-50"
                  >
                    <span className="w-6 h-6 rounded-full bg-theme-charcoal/[0.04] flex items-center justify-center shrink-0 group-hover:bg-theme-gold/10 transition-colors">
                      <Icon weight="thin" className="w-3.5 h-3.5 text-theme-charcoal/75 group-hover:text-theme-gold transition-colors" />
                    </span>
                    <span className="font-sans text-base md:text-sm text-theme-charcoal/70 group-hover:text-theme-charcoal transition-colors">
                      {chip.label}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── Handoff to a person ─── */}
        <AnimatePresence>
          {handoffOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="bg-white border border-theme-charcoal/10 rounded-2xl p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-theme-gold">Leave a message for the team</p>
                  <p className="font-sans text-base md:text-sm text-theme-charcoal/70 mt-1">A person replies by email, usually within one business day. Your conversation here is attached.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setHandoffOpen(false)}
                  className="shrink-0 p-1 text-theme-charcoal/40 hover:text-theme-charcoal"
                  aria-label="Close message form"
                >
                  <X weight="thin" className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  id="handoff-name"
                  type="text"
                  autoComplete="name"
                  aria-label="Your name"
                  placeholder="Your name"
                  value={handoff.name}
                  onChange={(e) => setHandoff({ ...handoff, name: e.target.value })}
                  className="w-full bg-white border border-theme-charcoal/20 px-3 py-2.5 font-sans text-base md:[@media(pointer:fine)]:text-sm placeholder:text-theme-charcoal/40 focus:outline-none focus:border-theme-gold rounded-lg"
                />
                <input
                  id="handoff-email"
                  type="email"
                  autoComplete="email"
                  aria-label="Email"
                  placeholder="Email"
                  value={handoff.email}
                  onChange={(e) => setHandoff({ ...handoff, email: e.target.value })}
                  className="w-full bg-white border border-theme-charcoal/20 px-3 py-2.5 font-sans text-base md:[@media(pointer:fine)]:text-sm placeholder:text-theme-charcoal/40 focus:outline-none focus:border-theme-gold rounded-lg"
                />
                <input
                  id="handoff-order"
                  type="text"
                  aria-label="Order number, if you have one"
                  placeholder="Order number, if you have one"
                  value={handoff.orderNumber}
                  onChange={(e) => setHandoff({ ...handoff, orderNumber: e.target.value })}
                  className="col-span-2 w-full bg-white border border-theme-charcoal/20 px-3 py-2.5 font-sans text-base md:[@media(pointer:fine)]:text-sm placeholder:text-theme-charcoal/40 focus:outline-none focus:border-theme-gold rounded-lg"
                />
                <textarea
                  id="handoff-message"
                  rows={3}
                  aria-label="What can the team help with?"
                  placeholder="What can the team help with?"
                  value={handoff.message}
                  onChange={(e) => setHandoff({ ...handoff, message: e.target.value })}
                  className="col-span-2 w-full bg-white border border-theme-charcoal/20 px-3 py-2.5 font-sans text-base md:[@media(pointer:fine)]:text-sm placeholder:text-theme-charcoal/40 focus:outline-none focus:border-theme-gold rounded-lg resize-none"
                />
              </div>
              {handoffState === "error" && (
                <p className="mt-2 font-sans text-[12px] text-red-800/80">
                  We couldn’t confirm your message. Check your details, try again or email support@tarifeattar.com.
                </p>
              )}
              <button
                type="button"
                onClick={submitHandoff}
                disabled={handoffState === "sending"}
                className="mt-3 w-full flex items-center justify-center gap-2 bg-theme-charcoal text-theme-alabaster font-mono text-[10px] uppercase tracking-[0.25em] py-3 rounded-full hover:bg-theme-charcoal/90 transition-colors disabled:opacity-50"
              >
                {handoffState === "sending" ? (
                  <CircleNotch weight="thin" className="w-4 h-4 animate-spin" />
                ) : (
                  <EnvelopeSimple weight="thin" className="w-4 h-4" />
                )}
                Send to the team
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Typing indicator when waiting for first chunk */}
        {isSending && localMessages[localMessages.length - 1]?.role === "user" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            <div className="w-7 h-7 rounded-full bg-theme-charcoal text-theme-gold flex items-center justify-center shrink-0">
              <Sparkle weight="thin" className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white border border-theme-charcoal/8 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-theme-charcoal/30 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-theme-charcoal/30 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-theme-charcoal/30 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* ─── Input Area ─── */}
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-theme-charcoal/10 bg-white/60 shrink-0">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-label="Message the concierge"
            placeholder="Ask about scents, orders, or anything..."
            className="w-full bg-white border border-theme-charcoal/20 px-4 py-3.5 pr-14 font-sans text-base md:[@media(pointer:fine)]:text-sm placeholder:text-theme-charcoal/40 focus:outline-none focus:border-theme-gold focus:ring-1 focus:ring-theme-gold/30 rounded-full shadow-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && message.trim() && !isSending) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <button
            onClick={() => handleSend()}
            disabled={isSending || !message.trim()}
            aria-label="Send"
            className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 bg-theme-charcoal text-theme-gold rounded-full flex items-center justify-center hover:bg-theme-charcoal/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? (
              <CircleNotch weight="thin" className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight weight="thin" className="w-4 h-4" />
            )}
          </button>
        </div>
        <button
          type="button"
          onClick={openHandoff}
          className="mt-1 w-full min-h-11 flex items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-widest text-theme-charcoal/60 hover:text-theme-gold transition-colors"
        >
          <EnvelopeSimple weight="thin" className="w-3 h-3" />
          Leave a message for the team
        </button>
      </div>
      </div>
    </motion.div>
  );
}
