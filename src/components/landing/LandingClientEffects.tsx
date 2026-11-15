"use client";

import { useEffect } from "react";

export default function LandingClientEffects() {
  useEffect(() => {
    // 1. Intersection Observer for fade-up reveal and gold hairline drawing
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      document.querySelectorAll(".reveal-on-scroll").forEach((el) => {
        el.classList.add("is-revealed");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
          }
        });
      },
      {
        rootMargin: "0px 0px -60px 0px",
        threshold: 0.1,
      }
    );

    const elements = document.querySelectorAll(".reveal-on-scroll");
    elements.forEach((el) => observer.observe(el));

    // 2. Slow subtle parallax on hero overlapping images (desktop only, width >= 768px)
    let animationFrameId: number;

    const handleScroll = () => {
      if (window.innerWidth < 768) return;
      const scrollY = window.scrollY;

      const heroLayer1 = document.getElementById("hero-layer-1");
      const heroLayer2 = document.getElementById("hero-layer-2");

      if (heroLayer1) {
        heroLayer1.style.transform = `translateY(${scrollY * 0.06}px)`;
      }
      if (heroLayer2) {
        heroLayer2.style.transform = `translateY(${-scrollY * 0.04}px)`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(handleScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return null;
}
