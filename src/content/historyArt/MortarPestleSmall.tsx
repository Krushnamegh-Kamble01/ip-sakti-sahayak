import React from "react";

export default function MortarPestleSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Heavy Diagonal Pestle */}
      <g transform="rotate(-30 135 115)" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        <path
          d="M130 35 C126 30 144 30 140 35 L138 150 C138 162 132 162 132 150 Z"
          strokeLinejoin="round"
        />
        <ellipse cx="135" cy="35" rx="7" ry="2.5" stroke="var(--color-gold)" strokeWidth="1.1" />
        <line x1="130" y1="95" x2="140" y2="95" stroke="var(--color-gold)" strokeWidth="1" />
      </g>

      {/* Stone Mortar Body */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Deep bowl curve */}
        <path
          d="M50 125 C50 185 80 200 120 200 C160 200 190 185 190 125"
          strokeLinejoin="round"
        />
        {/* Rim ellipse */}
        <ellipse cx="120" cy="125" rx="70" ry="18" strokeWidth="1.5" />
        <ellipse cx="120" cy="125" rx="60" ry="13" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="2 3" />

        {/* Foot / Pedestal base */}
        <path
          d="M95 200 L88 212 L152 212 L145 200"
          strokeLinejoin="round"
        />
        <line x1="82" y1="212" x2="158" y2="212" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Small leaf sprig at base */}
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke">
        <path d="M48 208 C36 195 24 198 18 196" strokeLinecap="round" />
        <path d="M36 200 C28 188 32 182 40 188 Z" />
      </g>
    </svg>
  );
}
