"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { GlobalFooter } from "@/components/navigation";
import styles from "./road.module.css";

export function HomeClient({ children }: { children?: ReactNode }) {
  const film = useRef<HTMLVideoElement>(null);
  const pausedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = film.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    let visible = false;
    const sync = () => {
      if (
        pausedByVisitor.current ||
        !visible ||
        document.hidden ||
        motion.matches ||
        connection?.saveData
      ) {
        video.pause();
      } else {
        void video.play().catch(() => setPlaying(false));
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <>
      <main id="main-content" tabIndex={-1}>
        <section className={styles.road} aria-labelledby="atlas-title">
          <Image
            className={styles.frame}
            src="/film/atlas-attar.webp"
            alt=""
            fill
            priority
            unoptimized
          />
          <video
            ref={film}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className={styles.frame}
            hidden={failed}
            poster="/film/atlas-attar.webp"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
            src="/film/atlas-attar.mp4"
          />
          <div className={styles.copy}>
            <p>Perfume oils</p>
            <h1 id="atlas-title">
              The Atlas
            </h1>
            <div className={styles.links}>
              <Link href="/atlas">Shop the Atlas</Link>
              <Link href="/relic">Rare attars</Link>
            </div>
          </div>
          {!failed && (
            <button
              className={styles.control}
              type="button"
              aria-label={playing ? "Pause film" : "Play film"}
              onClick={() => {
                const video = film.current;
                if (!video) return;
                pausedByVisitor.current = !video.paused;
                if (video.paused) void video.play().catch(() => setPlaying(false));
                else video.pause();
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d={playing ? "M4 2h2v12H4zM10 2h2v12h-2z" : "M4 2l10 6-10 6z"} />
              </svg>
            </button>
          )}
        </section>
        {children}
      </main>
      <GlobalFooter theme="dark" />
    </>
  );
}
