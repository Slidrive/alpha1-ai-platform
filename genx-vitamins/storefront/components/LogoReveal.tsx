"use client";

import { useEffect, useRef, useState } from "react";

/** Plays the logo animation once and holds the finished logo. Falls back to a still image
 *  when motion is turned off, autoplay is blocked, or the file fails. */
export default function LogoReveal({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      return;
    }
    v.muted = true;
    v.play().catch((e: DOMException) => {
      if (e.name !== "AbortError") setStill(true);
    });
  }, []);

  return (
    <div className={`logo-reveal ${className}`}>
      {still ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/brand/logo-still.jpg" alt="Gen X Vitamins" width={900} height={900} />
      ) : (
        <video ref={ref} src="/brand/logo-reveal.mp4" width={900} height={900} muted playsInline
          preload="auto" aria-label="Gen X Vitamins logo" onError={() => setStill(true)} />
      )}
    </div>
  );
}
