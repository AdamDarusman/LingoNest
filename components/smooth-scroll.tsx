"use client";

import { useEffect } from "react";
import Lenis from "lenis";

let engine: Lenis | undefined;

export function scrollToTop() {
  if (!engine) return window.scrollTo(0, 0);
  engine.reset();
  engine.scrollTo(0, { immediate: true });
}

export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function configure() {
      engine?.destroy();
      engine = reduced.matches
        ? undefined
        : new Lenis({ autoRaf: true, lerp: 0.13, syncTouch: false });
    }
    configure();
    reduced.addEventListener("change", configure);
    return () => {
      reduced.removeEventListener("change", configure);
      engine?.destroy();
      engine = undefined;
    };
  }, []);
  return null;
}
