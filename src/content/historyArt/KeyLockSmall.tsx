import React from "react";

export default function KeyLockSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Heavy Security Padlock (Left / Center) */}
      <g transform="translate(45, 65)" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Shackle (Curved U-bar) */}
        <path
          d="M25 55 L25 32 C25 10 75 10 75 32 L75 55"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Shackle lock notch */}
        <line x1="68" y1="42" x2="75" y2="42" stroke="var(--color-gold)" strokeWidth="1.2" />

        {/* Lock Body */}
        <rect x="12" y="55" width="76" height="70" rx="8" strokeWidth="1.6" />
        {/* Inner gold security plate */}
        <rect x="18" y="61" width="64" height="58" rx="6" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 3" />

        {/* Keyhole (Circular upper hole with tapered slot) */}
        <g transform="translate(50, 90)">
          <circle cx="0" cy="-4" r="5" stroke="var(--color-gold)" strokeWidth="1.4" />
          <path d="M-3 -1 L-5 12 L5 12 L3 -1 Z" stroke="var(--color-gold)" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="0" cy="-4" r="2" fill="var(--color-gold)" />
        </g>
      </g>

      {/* Ornate Brass Patent Key (Angled on right) */}
      <g transform="rotate(38 175 125)" stroke="var(--color-gold)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Key Bow (Ornate traditional loop handle) */}
        <circle cx="175" cy="45" r="15" strokeWidth="1.5" />
        <circle cx="175" cy="45" r="9" stroke="var(--color-ink)" strokeWidth="1.2" />
        <circle cx="175" cy="45" r="3" fill="var(--color-gold)" />
        
        {/* Key Collar */}
        <rect x="171" y="60" width="8" height="5" rx="1" strokeWidth="1.2" />

        {/* Key Shaft */}
        <line x1="175" y1="65" x2="175" y2="180" stroke="var(--color-ink)" strokeWidth="1.6" strokeLinecap="round" />

        {/* Key Bit (Notches that open the patent lock) */}
        <path
          d="M175 145 L195 145 L195 155 L186 155 L186 165 L198 165 L198 178 L175 178"
          strokeLinejoin="round"
        />
        {/* Ward cutouts */}
        <line x1="188" y1="145" x2="188" y2="152" stroke="var(--color-gold)" strokeWidth="1" />
      </g>
    </svg>
  );
}
