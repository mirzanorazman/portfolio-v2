"use client";

import { useEffect, useRef } from "react";

type SectionRevealProps = {
  children: React.ReactNode;
  className?: string;
};

export function SectionReveal({ children, className }: SectionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    el.dataset.reveal = "pending";
    const reveal = () => {
      el.dataset.reveal = "visible";
      observer.disconnect();
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      },
      { threshold: 0.02, rootMargin: "0px 0px 40px 0px" },
    );
    observer.observe(el);
    el.addEventListener("focusin", reveal);
    window.addEventListener("hashchange", reveal);

    return () => {
      observer.disconnect();
      el.removeEventListener("focusin", reveal);
      window.removeEventListener("hashchange", reveal);
      delete el.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} className={className ? `section-reveal ${className}` : "section-reveal"}>
      {children}
    </div>
  );
}
