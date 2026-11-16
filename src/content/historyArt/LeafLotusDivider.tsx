import React from "react";

export default function LeafLotusDivider({ className = "w-48 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Flanking horizontal thin ornamental hairpins */}
      <line x1="10" y1="20" x2="85" y2="20" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
      <line x1="60" y1="20" x2="85" y2="20" stroke="var(--color-gold)" strokeWidth="1" vectorEffect="non-scaling-stroke" />

      <line x1="155" y1="20" x2="230" y2="20" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
      <line x1="155" y1="20" x2="180" y2="20" stroke="var(--color-gold)" strokeWidth="1" vectorEffect="non-scaling-stroke" />

      {/* Central Sacred Lotus Blossom & Flanking Leaves */}
      <g vectorEffect="non-scaling-stroke">
        {/* Left spreading lotus leaf */}
        <path
          d="M102 20 C92 12 85 24 95 24 C100 24 102 22 102 20 Z"
          stroke="#4F6B4A"
          strokeWidth="1.2"
          fill="none"
        />

        {/* Right spreading lotus leaf */}
        <path
          d="M138 20 C148 12 155 24 145 24 C140 24 138 22 138 20 Z"
          stroke="#4F6B4A"
          strokeWidth="1.2"
          fill="none"
        />

        {/* Lotus Bud / Blossom (Center) */}
        <g stroke="var(--color-gold)" strokeWidth="1.3" fill="none">
          {/* Central petal */}
          <path d="M120 8 C115 15 115 26 120 28 C125 26 125 15 120 8 Z" />
          <line x1="120" y1="12" x2="120" y2="26" strokeWidth="0.8" />

          {/* Left petal */}
          <path d="M116 14 C110 18 110 26 118 28" />

          {/* Right petal */}
          <path d="M124 14 C130 18 130 26 122 28" />

          {/* Base seed pod bindu */}
          <circle cx="120" cy="28" r="1.8" fill="var(--color-gold)" />
        </g>

        {/* Tiny flanking gold dots */}
        <circle cx="85" cy="20" r="1.5" fill="var(--color-gold)" />
        <circle cx="155" cy="20" r="1.5" fill="var(--color-gold)" />
      </g>
    </svg>
  );
}
