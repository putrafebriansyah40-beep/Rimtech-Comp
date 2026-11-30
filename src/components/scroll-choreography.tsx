"use client";

import { useEffect } from "react";

/**
 * ScrollChoreography mengaktifkan reveal progresif dan pengisian jalur alur servis (`--sc-p`)
 * saat pengguna menggulir halaman utama, sekaligus menghormati `prefers-reduced-motion`.
 */
export function ScrollChoreography() {
  useEffect(() => {
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const workflowSection = document.getElementById("alur-servis");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      for (const el of revealEls) el.classList.add("is-visible");
      if (workflowSection) workflowSection.style.setProperty("--sc-p", "1");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -48px 0px" }
    );

    for (const el of revealEls) observer.observe(el);

    let rafId = 0;
    const syncRailProgress = () => {
      rafId = 0;
      if (!workflowSection) return;
      const rect = workflowSection.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(0, (window.innerHeight * 0.72 - rect.top) / Math.max(rect.height * 0.65, 1))
      );
      workflowSection.style.setProperty("--sc-p", progress.toFixed(3));
    };

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(syncRailProgress);
      }
    };

    syncRailProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return null;
}
