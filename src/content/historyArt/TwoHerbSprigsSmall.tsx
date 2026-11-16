import React from "react";

export default function TwoHerbSprigsSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Botanical Plate: Two Crossed Medicinal Herb Sprigs */}

      {/* Sprig 1 (Arching from right to top-left) */}
      <g stroke="#4F6B4A" strokeWidth="1.4" fill="none" vectorEffect="non-scaling-stroke">
        {/* Main stem */}
        <path
          d="M175 205 C160 160 120 100 65 55"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Leaves on Sprig 1 */}
        <path d="M148 152 C158 136 172 136 170 148 C166 160 152 160 148 152 Z" />
        <path d="M126 122 C114 108 116 94 128 94 C138 98 136 114 126 122 Z" />
        <path d="M102 96 C112 80 126 80 124 92 C120 102 108 102 102 96 Z" />
        <path d="M78 70 C66 56 68 44 80 44 C90 48 88 64 78 70 Z" />

        {/* Terminal Leaf */}
        <path d="M65 55 C52 42 56 32 68 34 C76 40 74 50 65 55 Z" stroke="var(--color-gold)" strokeWidth="1.2" />
      </g>

      {/* Sprig 2 (Arching from left to top-right with serrated leaflets and berries) */}
      <g stroke="#4F6B4A" strokeWidth="1.4" fill="none" vectorEffect="non-scaling-stroke">
        {/* Main stem */}
        <path
          d="M65 205 C80 160 120 100 175 55"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Leaves on Sprig 2 */}
        <path d="M92 152 C82 136 68 136 70 148 C74 160 88 160 92 152 Z" />
        <path d="M114 122 C126 108 124 94 112 94 C102 98 104 114 114 122 Z" />
        <path d="M138 96 C128 80 114 80 116 92 C120 102 132 102 138 96 Z" />
        <path d="M162 70 C174 56 172 44 160 44 C150 48 152 64 162 70 Z" />

        {/* Terminal Leaf */}
        <path d="M175 55 C188 42 184 32 172 34 C164 40 166 50 175 55 Z" stroke="var(--color-gold)" strokeWidth="1.2" />
      </g>

      {/* Crossing point bound with gold tie cord */}
      <g transform="translate(120, 126)">
        <ellipse cx="0" cy="0" rx="6" ry="6" stroke="var(--color-gold)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <line x1="-5" y1="-5" x2="5" y2="5" stroke="var(--color-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </g>

      {/* Small ripe medicinal berries (Triphala fruitlets) in gold */}
      <circle cx="152" cy="144" r="3.5" stroke="var(--color-gold)" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke" />
      <circle cx="152" cy="144" r="1.5" fill="var(--color-gold)" />
      
      <circle cx="88" cy="144" r="3.5" stroke="var(--color-gold)" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke" />
      <circle cx="88" cy="144" r="1.5" fill="var(--color-gold)" />
    </svg>
  );
}
