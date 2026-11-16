import React from "react";

export default function SailingShipSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Ocean sea swells and waves */}
      <g stroke="var(--color-ink)" strokeWidth="1.2" opacity="0.6" vectorEffect="non-scaling-stroke">
        <path d="M20 195 Q40 188 60 195 T100 195 T140 195 T180 195 T220 195" />
        <path d="M35 208 Q55 202 75 208 T115 208 T155 208 T195 208" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 4" />
      </g>

      {/* Ancient Merchant Ship (Dhow / Trading Galley) */}
      <g vectorEffect="non-scaling-stroke">
        {/* Wooden Hull */}
        <path
          d="M35 155 C55 188 165 192 195 155 L205 145 L30 145 Z"
          stroke="var(--color-ink)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Planking lines along the hull */}
        <path d="M36 155 C60 178 160 180 192 155" stroke="var(--color-gold)" strokeWidth="1" strokeLinecap="round" />
        <path d="M42 165 C68 184 150 186 182 165" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7" strokeLinecap="round" />

        {/* Tall Main Mast (Center) */}
        <line x1="120" y1="35" x2="120" y2="145" stroke="var(--color-ink)" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="120" cy="35" r="2.5" fill="var(--color-gold)" />

        {/* Fore Mast */}
        <line x1="68" y1="65" x2="68" y2="145" stroke="var(--color-ink)" strokeWidth="1.4" strokeLinecap="round" />

        {/* Lateen Main Sail (Curved triangular billowing sail) */}
        <path
          d="M120 45 C155 60 162 105 160 135 L120 135 Z"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M120 75 C142 85 146 112 145 135" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="2 3" />

        {/* Fore Sail */}
        <path
          d="M68 75 C95 88 100 118 98 138 L68 138 Z"
          stroke="var(--color-ink)"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />

        {/* Rigging Stay Lines */}
        <line x1="120" y1="42" x2="35" y2="145" stroke="var(--color-gold)" strokeWidth="1" opacity="0.7" />
        <line x1="120" y1="42" x2="195" y2="145" stroke="var(--color-gold)" strokeWidth="1" opacity="0.7" />
        <line x1="68" y1="68" x2="30" y2="145" stroke="var(--color-gold)" strokeWidth="0.9" opacity="0.6" />

        {/* Small gold pennant / flag flying from main mast */}
        <path d="M120 38 L142 44 L120 50 Z" stroke="var(--color-gold)" strokeWidth="1" fill="none" />
      </g>
    </svg>
  );
}
