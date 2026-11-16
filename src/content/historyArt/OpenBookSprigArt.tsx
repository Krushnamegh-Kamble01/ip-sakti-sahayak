import React from "react";

export default function OpenBookSprigArt({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Background delicate solar aura */}
      <circle
        cx="120"
        cy="120"
        r="95"
        stroke="var(--color-border)"
        strokeWidth="1"
        strokeDasharray="4 6"
        opacity="0.4"
        vectorEffect="non-scaling-stroke"
      />

      {/* Open Classical Compendium Book in Perspective */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Book Covers (Outer bottom curve) */}
        <path
          d="M25 168 C65 178 115 170 120 185 C125 170 175 178 215 168"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
        {/* Spine book block under gutter */}
        <line x1="120" y1="185" x2="120" y2="92" stroke="var(--color-gold)" strokeWidth="1.6" />

        {/* Left Page Outer Bound */}
        <path
          d="M25 168 L32 78 C70 88 112 80 120 92"
          strokeLinejoin="round"
        />
        {/* Left Page Inner Contour */}
        <path
          d="M28 162 L35 84 C72 92 112 85 120 95"
          stroke="var(--color-gold)"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />

        {/* Right Page Outer Bound */}
        <path
          d="M215 168 L208 78 C170 88 128 80 120 92"
          strokeLinejoin="round"
        />
        {/* Right Page Inner Contour */}
        <path
          d="M212 162 L205 84 C168 92 128 85 120 95"
          stroke="var(--color-gold)"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />

        {/* Left Page Text Lines */}
        <g stroke="var(--color-ink)" strokeWidth="1" strokeLinecap="round" opacity="0.65">
          <line x1="48" y1="98" x2="108" y2="98" />
          <line x1="48" y1="110" x2="108" y2="110" />
          <line x1="48" y1="122" x2="104" y2="122" />
          <line x1="48" y1="134" x2="108" y2="134" />
          <line x1="48" y1="146" x2="95" y2="146" />
        </g>

        {/* Right Page Text Lines */}
        <g stroke="var(--color-ink)" strokeWidth="1" strokeLinecap="round" opacity="0.65">
          <line x1="132" y1="98" x2="192" y2="98" />
          <line x1="132" y1="110" x2="192" y2="110" />
          <line x1="132" y1="122" x2="188" y2="122" />
          <line x1="132" y1="134" x2="192" y2="134" />
          <line x1="132" y1="146" x2="175" y2="146" />
        </g>

        {/* Book Ribbon Marker */}
        <path
          d="M120 92 C115 120 135 155 125 195"
          stroke="var(--color-gold)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>

      {/* Fresh Botanical Herb Sprig draped across the book gutter */}
      <g stroke="#4F6B4A" strokeWidth="1.4" fill="none" vectorEffect="non-scaling-stroke">
        {/* Stem arching across */}
        <path
          d="M80 160 C110 140 140 115 170 85"
          stroke="var(--color-ink)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Delicate leaves */}
        <path d="M105 145 C95 132 100 120 112 125 C120 130 118 144 105 145 Z" />
        <path d="M135 122 C148 110 158 114 154 125 C148 135 136 130 135 122 Z" />
        <path d="M152 100 C142 88 146 78 156 82 C165 86 162 98 152 100 Z" />

        {/* Small golden berries */}
        <circle cx="106" cy="144" r="3" stroke="var(--color-gold)" strokeWidth="1.2" />
        <circle cx="106" cy="144" r="1.2" fill="var(--color-gold)" />

        <circle cx="136" cy="122" r="3" stroke="var(--color-gold)" strokeWidth="1.2" />
        <circle cx="136" cy="122" r="1.2" fill="var(--color-gold)" />

        {/* Terminal leaf */}
        <path d="M170 85 C180 75 184 66 174 68 C165 70 164 80 170 85 Z" stroke="var(--color-gold)" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
