"use client";
import { useEffect, useRef } from "react";

// Scroll reveals and progress bar.
export default function Effects() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.dataset.fx = "1";

    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        (e.target as HTMLElement).dataset.in = "1";
        seen.unobserve(e.target);
      });
    }, { threshold: 0.08 });
    const watch = () => document.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => seen.observe(el));
    watch();
    const added = new MutationObserver(watch);
    added.observe(document.body, { childList: true, subtree: true });

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = root.scrollHeight - innerHeight;
        if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
        root.style.setProperty("--scroll", String(Math.min(scrollY, 1200)));
      });
    };

    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      delete root.dataset.fx;
      seen.disconnect(); added.disconnect(); cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div ref={bar} className="progress" />
    </>
  );
}
