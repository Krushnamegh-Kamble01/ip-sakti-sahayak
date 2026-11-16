import React from "react";

export default function DomeOutlineSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Ground plinth / base steps */}
      <line x1="20" y1="205" x2="220" y2="205" stroke="var(--color-border)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <line x1="30" y1="210" x2="210" y2="210" stroke="var(--color-gold)" strokeWidth="1.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />

      {/* Classical Parliamentary / Institutional Edifice with Central Dome */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Foundation podium */}
        <rect x="40" y="185" width="160" height="20" strokeWidth="1.5" />
        <line x1="40" y1="195" x2="200" y2="195" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 3" />

        {/* Circular Drum Base under Dome */}
        <rect x="65" y="145" width="110" height="40" strokeWidth="1.5" />
        
        {/* Colonnade Pillars along the drum */}
        <line x1="80" y1="145" x2="80" y2="185" strokeWidth="1.2" />
        <line x1="95" y1="145" x2="95" y2="185" strokeWidth="1.2" />
        <line x1="110" y1="145" x2="110" y2="185" strokeWidth="1.2" />
        <line x1="130" y1="145" x2="130" y2="185" strokeWidth="1.2" />
        <line x1="145" y1="145" x2="145" y2="185" strokeWidth="1.2" />
        <line x1="160" y1="145" x2="160" y2="185" strokeWidth="1.2" />

        {/* Entablature cornice above pillars */}
        <line x1="60" y1="145" x2="180" y2="145" stroke="var(--color-gold)" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="62" y1="140" x2="178" y2="140" strokeWidth="1.3" />

        {/* Majestic Hemispherical Central Dome */}
        <path
          d="M65 140 C65 75 175 75 175 140"
          strokeWidth="1.6"
        />
        {/* Inner dome ribbed meridians */}
        <path d="M90 140 C90 92 120 78 120 78" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 3" />
        <path d="M150 140 C150 92 120 78 120 78" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="120" y1="78" x2="120" y2="140" stroke="var(--color-gold)" strokeWidth="1" />

        {/* Dome Lantern Cupola & Finial (Kalasha / Spire) */}
        <rect x="112" y="65" width="16" height="13" stroke="var(--color-gold)" strokeWidth="1.3" />
        <path d="M112 65 C112 55 128 55 128 65 Z" stroke="var(--color-gold)" strokeWidth="1.3" />
        <line x1="120" y1="55" x2="120" y2="40" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="120" cy="38" r="3" fill="var(--color-gold)" />
      </g>

      {/* Flanking botanical palm/laurel branches */}
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke">
        <path d="M35 185 C30 165 25 150 35 135" strokeLinecap="round" />
        <path d="M30 160 C22 152 28 145 35 152 Z" />
        
        <path d="M205 185 C210 165 215 150 205 135" strokeLinecap="round" />
        <path d="M210 160 C218 152 212 145 205 152 Z" />
      </g>
    </svg>
  );
}
