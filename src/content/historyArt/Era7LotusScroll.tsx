import React from "react";

export default function Era7LotusScroll({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Halo of authority */}
      <circle
        cx="120"
        cy="110"
        r="90"
        stroke="var(--color-border)"
        strokeWidth="1"
        strokeDasharray="4 6"
        opacity="0.4"
        vectorEffect="non-scaling-stroke"
      />

      {/* Official Government Charter / Legal Scroll (Center-upper) */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Top curled roll */}
        <ellipse cx="120" cy="45" rx="55" ry="9" stroke="var(--color-ink)" strokeWidth="1.5" />
        <ellipse cx="120" cy="45" rx="48" ry="6" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="2 3" />

        {/* Scroll body sides */}
        <line x1="65" y1="45" x2="65" y2="150" />
        <line x1="175" y1="45" x2="175" y2="150" />

        {/* Bottom curled roll */}
        <path d="M65 150 C65 162 175 162 175 150" />
        <path d="M65 150 C65 142 175 142 175 150" stroke="var(--color-gold)" strokeWidth="1" />

        {/* Inner gold statutory margin */}
        <line x1="75" y1="58" x2="165" y2="58" stroke="var(--color-gold)" strokeWidth="1" />
        <line x1="75" y1="138" x2="165" y2="138" stroke="var(--color-gold)" strokeWidth="1" />

        {/* Statutory text lines */}
        <g stroke="var(--color-ink)" strokeWidth="1.1" strokeLinecap="round" opacity="0.75">
          <line x1="82" y1="72" x2="158" y2="72" />
          <line x1="82" y1="84" x2="158" y2="84" />
          <line x1="82" y1="96" x2="150" y2="96" />
          <line x1="82" y1="108" x2="158" y2="108" />
          <line x1="82" y1="120" x2="140" y2="120" />
        </g>

        {/* Official seal pendant hanging from scroll */}
        <g transform="translate(120, 155)">
          <line x1="0" y1="0" x2="0" y2="16" stroke="var(--color-gold)" strokeWidth="1.4" />
          <circle cx="0" cy="22" r="10" stroke="var(--color-gold)" strokeWidth="1.4" />
          <circle cx="0" cy="22" r="6" stroke="var(--color-gold)" strokeWidth="0.9" strokeDasharray="2 2" />
          <circle cx="0" cy="22" r="2" fill="var(--color-gold)" />
        </g>
      </g>

      {/* Lotus-like Leaf Cluster cradling the scroll at base */}
      <g stroke="#4F6B4A" strokeWidth="1.4" fill="none" vectorEffect="non-scaling-stroke">
        {/* Central main lotus petal */}
        <path d="M120 162 C110 185 110 205 120 216 C130 205 130 185 120 162 Z" stroke="var(--color-gold)" strokeWidth="1.3" />
        <line x1="120" y1="170" x2="120" y2="210" stroke="var(--color-gold)" strokeWidth="0.8" />

        {/* Inner pair of lotus leaves */}
        <path d="M110 170 C90 185 85 205 105 214 C116 205 118 190 110 170 Z" />
        <path d="M130 170 C150 185 155 205 135 214 C124 205 122 190 130 170 Z" />

        {/* Outer broad lotus leaves */}
        <path d="M95 180 C70 190 62 208 85 215 C100 210 102 198 95 180 Z" />
        <path d="M145 180 C170 190 178 208 155 215 C140 210 138 198 145 180 Z" />

        {/* Supporting horizontal water / leaf base line */}
        <path
          d="M55 215 C85 220 155 220 185 215"
          stroke="var(--color-gold)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
