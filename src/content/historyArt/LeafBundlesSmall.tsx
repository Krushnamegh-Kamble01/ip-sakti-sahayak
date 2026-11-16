import React from "react";

export default function LeafBundlesSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Ground shelf line */}
      <line x1="20" y1="190" x2="220" y2="190" stroke="var(--color-border)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />

      {/* Three Small Palm-Leaf Manuscript Bundles Side by Side (Brihat Trayi) */}

      {/* Bundle 1 (Left - Charaka) */}
      <g transform="translate(32, 75)" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke">
        {/* Cover board */}
        <rect x="0" y="25" width="48" height="85" rx="3" strokeWidth="1.5" />
        <line x1="0" y1="35" x2="48" y2="35" stroke="var(--color-gold)" strokeWidth="1" />
        <line x1="0" y1="100" x2="48" y2="100" stroke="var(--color-gold)" strokeWidth="1" />
        {/* Leaves stack sides */}
        <line x1="6" y1="42" x2="42" y2="42" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        <line x1="6" y1="52" x2="42" y2="52" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        <line x1="6" y1="62" x2="42" y2="62" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        {/* Binding cord wrapped around */}
        <line x1="24" y1="25" x2="24" y2="110" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="24" cy="68" r="4" stroke="var(--color-gold)" strokeWidth="1.2" />
        <circle cx="24" cy="68" r="1.5" fill="var(--color-gold)" />
      </g>

      {/* Bundle 2 (Center - Sushruta - slightly taller) */}
      <g transform="translate(96, 60)" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke">
        {/* Cover board */}
        <rect x="0" y="20" width="48" height="105" rx="3" strokeWidth="1.5" />
        <line x1="0" y1="32" x2="48" y2="32" stroke="var(--color-gold)" strokeWidth="1" />
        <line x1="0" y1="113" x2="48" y2="113" stroke="var(--color-gold)" strokeWidth="1" />
        {/* Leaves stack sides */}
        <line x1="6" y1="42" x2="42" y2="42" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        <line x1="6" y1="54" x2="42" y2="54" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        <line x1="6" y1="66" x2="42" y2="66" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        <line x1="6" y1="78" x2="42" y2="78" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        {/* Binding cord wrapped around */}
        <line x1="24" y1="20" x2="24" y2="125" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="24" cy="72" r="4.5" stroke="var(--color-gold)" strokeWidth="1.2" />
        <circle cx="24" cy="72" r="1.8" fill="var(--color-gold)" />
      </g>

      {/* Bundle 3 (Right - Vagbhata) */}
      <g transform="translate(160, 75)" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke">
        {/* Cover board */}
        <rect x="0" y="25" width="48" height="85" rx="3" strokeWidth="1.5" />
        <line x1="0" y1="35" x2="48" y2="35" stroke="var(--color-gold)" strokeWidth="1" />
        <line x1="0" y1="100" x2="48" y2="100" stroke="var(--color-gold)" strokeWidth="1" />
        {/* Leaves stack sides */}
        <line x1="6" y1="42" x2="42" y2="42" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        <line x1="6" y1="52" x2="42" y2="52" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        <line x1="6" y1="62" x2="42" y2="62" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" />
        {/* Binding cord wrapped around */}
        <line x1="24" y1="25" x2="24" y2="110" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="24" cy="68" r="4" stroke="var(--color-gold)" strokeWidth="1.2" />
        <circle cx="24" cy="68" r="1.5" fill="var(--color-gold)" />
      </g>

      {/* Botanical herb leaf resting across the bundle tops */}
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke">
        <path d="M75 90 C100 80 140 80 165 92" strokeLinecap="round" />
        <path d="M120 80 C110 68 118 60 128 66 Z" />
      </g>
    </svg>
  );
}
