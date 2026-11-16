import React from "react";

export default function FireAltarSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Stepped Vedic Fire Altar (Yajna Kunda) */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Lowest widest plinth step */}
        <polygon points="30,205 210,205 195,185 45,185" strokeLinejoin="round" />
        <line x1="30" y1="205" x2="30" y2="212" strokeLinecap="round" />
        <line x1="210" y1="205" x2="210" y2="212" strokeLinecap="round" />
        <line x1="30" y1="212" x2="210" y2="212" strokeLinecap="round" />

        {/* Middle step */}
        <polygon points="48,185 192,185 180,165 60,165" strokeLinejoin="round" />
        {/* Gold accent on altar rim */}
        <line x1="48" y1="185" x2="192" y2="185" stroke="var(--color-gold)" strokeWidth="1" strokeLinecap="round" />

        {/* Top inner kunda basin */}
        <polygon points="62,165 178,165 168,145 72,145" strokeLinejoin="round" />
        <line x1="62" y1="165" x2="178" y2="165" stroke="var(--color-gold)" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Sacred Fire (Agni / Flame rising from center) */}
      <g stroke="var(--color-gold)" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke">
        {/* Main central flame tongue */}
        <path
          d="M120 45 C132 75 145 105 130 135 C124 145 116 145 110 135 C95 105 108 75 120 45 Z"
          strokeLinejoin="round"
        />
        {/* Inner flame core */}
        <path
          d="M120 75 C126 95 132 115 124 135 C120 142 120 142 116 135 C108 115 114 95 120 75 Z"
          strokeWidth="1.1"
          strokeDasharray="2 3"
        />
        {/* Left leaping flame tongue */}
        <path
          d="M110 135 C92 120 90 98 100 85 C102 98 108 110 114 122"
          strokeLinecap="round"
        />
        {/* Right leaping flame tongue */}
        <path
          d="M130 135 C148 120 150 98 140 85 C138 98 132 110 126 122"
          strokeLinecap="round"
        />

        {/* Tiny golden spark / bindu */}
        <circle cx="120" cy="115" r="2" fill="var(--color-gold)" />
        <circle cx="120" cy="35" r="1.5" fill="var(--color-gold)" />
      </g>

      {/* Fresh offering leaf sprig beside the altar base */}
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke">
        <path d="M40 212 C28 208 20 214 15 212" strokeLinecap="round" />
        <path d="M30 208 C24 198 28 194 35 200 Z" />
      </g>
    </svg>
  );
}
