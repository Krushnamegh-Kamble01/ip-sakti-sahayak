import React from "react";

export default function TulsiSprigSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Central slender woody stem */}
      <path
        d="M120 215 C118 170 122 110 120 35"
        stroke="var(--color-ink)"
        strokeWidth="1.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Opposite decussate branching stems */}
      <path d="M120 180 C95 165 75 168 55 175" stroke="var(--color-ink)" strokeWidth="1.3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d="M120 180 C145 165 165 168 185 175" stroke="var(--color-ink)" strokeWidth="1.3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />

      <path d="M120 135 C100 120 85 125 65 130" stroke="var(--color-ink)" strokeWidth="1.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d="M120 135 C140 120 155 125 175 130" stroke="var(--color-ink)" strokeWidth="1.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />

      {/* Ovate serrated Tulsi leaves with leaf-green accent */}
      <g stroke="#4F6B4A" strokeWidth="1.3" fill="none" vectorEffect="non-scaling-stroke">
        {/* Lower Left Leaf */}
        <path d="M55 175 C40 155 42 135 60 130 C76 136 78 160 55 175 Z" />
        <path d="M55 170 C48 152 50 140 60 130" strokeWidth="0.8" />

        {/* Lower Right Leaf */}
        <path d="M185 175 C200 155 198 135 180 130 C164 136 162 160 185 175 Z" />
        <path d="M185 170 C192 152 190 140 180 130" strokeWidth="0.8" />

        {/* Upper Left Leaf */}
        <path d="M65 130 C52 112 55 98 70 94 C82 98 84 116 65 130 Z" />
        {/* Upper Right Leaf */}
        <path d="M175 130 C188 112 185 98 170 94 C158 98 156 116 175 130 Z" />
      </g>

      {/* Terminal Tulsi inflorescence spike (Manjari with verticillasters) */}
      <g stroke="var(--color-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke">
        <circle cx="120" cy="78" r="4" fill="none" />
        <circle cx="120" cy="78" r="1.5" fill="var(--color-gold)" />
        <path d="M112 78 C110 74 130 74 128 78" />

        <circle cx="120" cy="62" r="3.5" fill="none" />
        <circle cx="120" cy="62" r="1.5" fill="var(--color-gold)" />
        <path d="M114 62 C112 58 128 58 126 62" />

        <circle cx="120" cy="48" r="3" fill="none" />
        <circle cx="120" cy="48" r="1.2" fill="var(--color-gold)" />

        <circle cx="120" cy="35" r="2.5" fill="var(--color-gold)" />
      </g>
    </svg>
  );
}
