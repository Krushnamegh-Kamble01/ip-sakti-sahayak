import React from "react";

export default function ReedPenSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Traditional Reed Pen (Kalam / Lekhani) set diagonally */}
      <g transform="rotate(-36 120 120)" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Hollow cylindrical bamboo / reed shaft */}
        <line x1="114" y1="25" x2="114" y2="185" strokeLinecap="round" />
        <line x1="126" y1="25" x2="126" y2="185" strokeLinecap="round" />

        {/* Top cut of reed shaft */}
        <ellipse cx="120" cy="25" rx="6" ry="3" stroke="var(--color-gold)" strokeWidth="1.2" />

        {/* Reed joint nodes (bamboo rings) */}
        <ellipse cx="120" cy="75" rx="7" ry="2.5" stroke="var(--color-gold)" strokeWidth="1.1" />
        <ellipse cx="120" cy="130" rx="7" ry="2.5" stroke="var(--color-gold)" strokeWidth="1.1" />

        {/* Sharpened angled nib cut */}
        <path
          d="M114 185 L120 220 L126 185"
          strokeLinejoin="round"
        />
        {/* Slit in the nib (capillary ink channel) */}
        <line x1="120" y1="195" x2="120" y2="220" stroke="var(--color-gold)" strokeWidth="1.3" />

        {/* Small ink droplet suspended from the nib tip */}
        <circle cx="120" cy="228" r="2.5" fill="var(--color-gold)" />
      </g>

      {/* Classical scroll curl at the base of the pen */}
      <g stroke="var(--color-border)" strokeWidth="1.2" opacity="0.6" vectorEffect="non-scaling-stroke">
        <path d="M40 185 C65 210 175 210 200 185" strokeLinecap="round" />
        <path d="M50 192 C75 215 165 215 190 192" strokeLinecap="round" strokeDasharray="3 3" />
      </g>
    </svg>
  );
}
