import React from "react";

export default function MagnifyingManuscriptSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Palm-leaf Manuscript Folio underneath (Prior art document) */}
      <g transform="rotate(-6 110 115)" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke">
        {/* Folio border */}
        <rect x="25" y="60" width="170" height="90" rx="4" strokeWidth="1.5" />
        <rect x="30" y="65" width="160" height="80" rx="3" stroke="var(--color-gold)" strokeWidth="0.9" strokeDasharray="3 3" />

        {/* Binding cord hole (Vedha) */}
        <circle cx="50" cy="105" r="4" stroke="var(--color-gold)" strokeWidth="1.2" />
        <circle cx="50" cy="105" r="1.5" fill="var(--color-gold)" />

        {/* Classical script lines */}
        <g stroke="var(--color-ink)" strokeWidth="1" strokeLinecap="round" opacity="0.6">
          <line x1="65" y1="78" x2="175" y2="78" />
          <line x1="65" y1="90" x2="175" y2="90" />
          <line x1="65" y1="102" x2="175" y2="102" />
          <line x1="65" y1="114" x2="175" y2="114" />
          <line x1="65" y1="126" x2="165" y2="126" />
          <line x1="65" y1="138" x2="145" y2="138" />
        </g>
      </g>

      {/* Prior Art Magnifying Glass (TKDL Search Lens) */}
      <g vectorEffect="non-scaling-stroke">
        {/* Lens Rim in Gold */}
        <circle cx="115" cy="105" r="46" stroke="var(--color-gold)" strokeWidth="2" />
        <circle cx="115" cy="105" r="41" stroke="var(--color-ink)" strokeWidth="1.2" strokeDasharray="3 4" />

        {/* Magnified Text Lines Inside the Lens with botanical leaf drawing */}
        <g stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round">
          <line x1="88" y1="92" x2="142" y2="92" />
          <line x1="84" y1="105" x2="146" y2="105" stroke="var(--color-gold)" strokeWidth="1.6" />
          <line x1="88" y1="118" x2="142" y2="118" />
        </g>
        {/* Small magnified botanical motif revealed inside the lens */}
        <g stroke="#4F6B4A" strokeWidth="1.2" fill="none">
          <path d="M115 105 C122 96 130 98 126 105 Z" />
          <circle cx="115" cy="105" r="2" fill="var(--color-gold)" />
        </g>

        {/* Glass reflection glare arc */}
        <path d="M85 85 C95 75 110 70 125 72" stroke="var(--color-gold)" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />

        {/* Heavy Handle extending to lower right */}
        <g transform="rotate(45 145 135)" stroke="var(--color-ink)" strokeWidth="1.6">
          <rect x="142" y="145" width="8" height="10" rx="1" stroke="var(--color-gold)" strokeWidth="1.2" />
          <line x1="146" y1="155" x2="146" y2="215" strokeLinecap="round" strokeWidth="2" />
          <ellipse cx="146" cy="216" rx="4" ry="2" stroke="var(--color-gold)" strokeWidth="1.2" />
        </g>
      </g>
    </svg>
  );
}
