import React from "react";

export default function SurgicalInstrumentsSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Three Classical Ayurvedic Surgical Instruments (Sushruta Samhita) */}

      {/* 1. Surgical Scalpel / Knife (Vriddhipatra / Shastra) - Angled on left */}
      <g transform="rotate(-20 80 120)" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Handle */}
        <line x1="80" y1="210" x2="80" y2="105" strokeLinecap="round" />
        <line x1="84" y1="210" x2="84" y2="105" strokeLinecap="round" strokeWidth="1" />
        {/* Handle grip bindings */}
        <line x1="77" y1="160" x2="87" y2="160" stroke="var(--color-gold)" strokeWidth="1" />
        <line x1="77" y1="175" x2="87" y2="175" stroke="var(--color-gold)" strokeWidth="1" />
        <line x1="77" y1="190" x2="87" y2="190" stroke="var(--color-gold)" strokeWidth="1" />
        {/* Scalpel Blade */}
        <path
          d="M80 105 L80 45 C80 45 92 65 92 95 L84 105 Z"
          strokeLinejoin="round"
        />
        <line x1="80" y1="45" x2="80" y2="105" stroke="var(--color-gold)" strokeWidth="1" />
      </g>

      {/* 2. Anatomical Forceps / Tongs (Samdamsha Yantra) - Center */}
      <g transform="translate(120, 115)" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Top spring hinge loop */}
        <circle cx="0" cy="-75" r="9" stroke="var(--color-gold)" strokeWidth="1.3" />
        <circle cx="0" cy="-75" r="3" fill="var(--color-gold)" />

        {/* Left arm */}
        <path d="M-6 -68 C-18 -20 -15 35 -4 80" strokeLinecap="round" />
        {/* Right arm */}
        <path d="M6 -68 C18 -20 15 35 4 80" strokeLinecap="round" />

        {/* Toothed gripping tips */}
        <line x1="-4" y1="78" x2="0" y2="78" stroke="var(--color-gold)" strokeWidth="1.2" />
        <line x1="4" y1="78" x2="0" y2="78" stroke="var(--color-gold)" strokeWidth="1.2" />
        
        {/* Cross-brace ring */}
        <ellipse cx="0" cy="10" rx="14" ry="4" stroke="var(--color-ink)" strokeWidth="1.2" strokeDasharray="3 3" />
      </g>

      {/* 3. Slender Surgical Probe (Shalaka) - Angled on right */}
      <g transform="rotate(22 165 120)" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Rod shaft */}
        <line x1="165" y1="215" x2="165" y2="40" strokeLinecap="round" />
        {/* Bulbous olive-tipped probe head */}
        <ellipse cx="165" cy="38" rx="4.5" ry="6.5" stroke="var(--color-gold)" strokeWidth="1.4" />
        <circle cx="165" cy="38" r="1.5" fill="var(--color-gold)" />
        {/* Spatula / spoon tail end */}
        <path d="M161 215 C161 222 169 222 169 215 Z" stroke="var(--color-gold)" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
