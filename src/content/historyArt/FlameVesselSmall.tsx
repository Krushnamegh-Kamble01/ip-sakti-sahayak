import React from "react";

export default function FlameVesselSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Alchemical Cooking Vessel (Valuka Yantra / Crucible) */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Vessel domed lid and handle ring */}
        <circle cx="120" cy="55" r="5" stroke="var(--color-gold)" strokeWidth="1.2" />
        <path d="M72 85 C85 62 155 62 168 85" strokeLinecap="round" />
        <ellipse cx="120" cy="85" rx="48" ry="10" stroke="var(--color-gold)" strokeWidth="1" />

        {/* Vessel globular earthen cauldron body */}
        <path
          d="M72 85 C55 120 70 152 120 152 C170 152 185 120 168 85"
          strokeLinejoin="round"
        />
        {/* Horizontal clay seal strip (Sandhi-bandhana) */}
        <path d="M66 112 C92 122 148 122 174 112" stroke="var(--color-gold)" strokeWidth="1.1" strokeDasharray="3 3" />
      </g>

      {/* Burner Tripod Hearth Stand */}
      <g stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke">
        <path d="M60 155 L45 208" strokeLinecap="round" />
        <path d="M180 155 L195 208" strokeLinecap="round" />
        <path d="M120 155 L120 208" strokeLinecap="round" />
        <line x1="40" y1="208" x2="200" y2="208" stroke="var(--color-border)" strokeWidth="1.2" />
      </g>

      {/* Sacred Purifying Flame (Agni) dancing beneath vessel */}
      <g stroke="var(--color-gold)" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke">
        {/* Central main flame tongue */}
        <path
          d="M120 160 C128 178 136 195 126 205 C120 210 114 210 110 205 C102 195 110 178 120 160 Z"
          strokeLinejoin="round"
        />
        {/* Left flame tongue */}
        <path d="M112 205 C98 195 96 182 105 174 C108 184 112 192 116 198" strokeLinecap="round" />
        {/* Right flame tongue */}
        <path d="M126 205 C140 195 142 182 133 174 C130 184 126 192 122 198" strokeLinecap="round" />
        <circle cx="120" cy="192" r="2" fill="var(--color-gold)" />
      </g>
    </svg>
  );
}
