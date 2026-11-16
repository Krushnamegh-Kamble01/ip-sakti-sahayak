import React from "react";

export default function ScrollSealSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Official Government Parchment / Act Scroll */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Upper curl */}
        <path
          d="M60 45 C60 35 180 35 180 45 C180 55 60 55 60 45 Z"
          strokeLinejoin="round"
        />
        <ellipse cx="60" cy="45" rx="6" ry="10" stroke="var(--color-gold)" strokeWidth="1.2" />

        {/* Scroll sides */}
        <line x1="60" y1="45" x2="60" y2="165" />
        <line x1="180" y1="45" x2="180" y2="165" />

        {/* Bottom rolled curl */}
        <path
          d="M60 165 C60 175 180 175 180 165 C180 155 60 155 60 165 Z"
          strokeLinejoin="round"
        />
        <ellipse cx="180" cy="165" rx="6" ry="10" stroke="var(--color-gold)" strokeWidth="1.2" />

        {/* Inner gold statutory margin */}
        <line x1="75" y1="62" x2="165" y2="62" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="75" y1="148" x2="165" y2="148" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 3" />

        {/* Legal Text Lines */}
        <g stroke="var(--color-ink)" strokeWidth="1.1" strokeLinecap="round" opacity="0.75">
          <line x1="80" y1="78" x2="160" y2="78" />
          <line x1="80" y1="92" x2="160" y2="92" />
          <line x1="80" y1="106" x2="150" y2="106" />
          <line x1="80" y1="120" x2="160" y2="120" />
          <line x1="80" y1="134" x2="140" y2="134" />
        </g>
      </g>

      {/* Hanging Silk Ribbon & Official Wax Seal (State Emblem / Seal) */}
      <g transform="translate(120, 168)" vectorEffect="non-scaling-stroke">
        {/* Ribbon tails */}
        <path d="M-6 0 L-14 38 L-4 34 L-2 0" stroke="var(--color-gold)" strokeWidth="1.3" fill="none" />
        <path d="M6 0 L14 38 L4 34 L2 0" stroke="var(--color-gold)" strokeWidth="1.3" fill="none" />

        {/* Circular Wax Seal */}
        <circle cx="0" cy="20" r="15" stroke="var(--color-gold)" strokeWidth="1.6" fill="none" />
        <circle cx="0" cy="20" r="11" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="2 3" />
        {/* Seal center emblem */}
        <circle cx="0" cy="20" r="4" stroke="var(--color-ink)" strokeWidth="1.2" fill="none" />
        <circle cx="0" cy="20" r="1.5" fill="var(--color-gold)" />
      </g>
    </svg>
  );
}
