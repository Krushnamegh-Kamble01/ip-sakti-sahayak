import React from "react";

export default function InkwellPenSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Heavy faceted Scholar's Inkwell */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Inkwell neck collar */}
        <ellipse cx="120" cy="130" rx="22" ry="7" strokeWidth="1.5" />
        <ellipse cx="120" cy="130" rx="16" ry="5" stroke="var(--color-gold)" strokeWidth="1" />

        {/* Inkwell octagonal body */}
        <path
          d="M98 130 L80 155 L85 195 L155 195 L160 155 L142 130"
          strokeLinejoin="round"
        />
        {/* Facet lines */}
        <line x1="80" y1="155" x2="160" y2="155" strokeWidth="1.2" />
        <line x1="105" y1="155" x2="108" y2="195" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="135" y1="155" x2="132" y2="195" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 3" />

        {/* Ink level line inside */}
        <line x1="88" y1="175" x2="152" y2="175" stroke="var(--color-gold)" strokeWidth="1.2" strokeDasharray="2 3" />

        {/* Inkwell foot plinth */}
        <line x1="75" y1="195" x2="165" y2="195" stroke="var(--color-gold)" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* Slender Dip Pen resting in the inkwell at an angle */}
      <g transform="rotate(32 120 120)" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Wooden pen holder shaft */}
        <line x1="120" y1="20" x2="120" y2="140" strokeLinecap="round" strokeWidth="1.6" />
        <line x1="123" y1="25" x2="123" y2="135" stroke="var(--color-gold)" strokeWidth="1" />

        {/* Pen finial top */}
        <circle cx="120" cy="18" r="3" stroke="var(--color-gold)" strokeWidth="1.2" />

        {/* Metallic ferrule collar */}
        <rect x="117" y="115" width="6" height="15" rx="1" stroke="var(--color-gold)" strokeWidth="1.2" />

        {/* Metallic writing nib */}
        <path d="M117 130 L120 150 L123 130" strokeLinejoin="round" />
        <line x1="120" y1="135" x2="120" y2="150" stroke="var(--color-gold)" strokeWidth="1" />
      </g>

      {/* Small ink droplet & leaf on writing desk */}
      <circle cx="178" cy="190" r="2.5" fill="var(--color-gold)" />
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke">
        <path d="M60 195 C50 185 45 190 38 188" strokeLinecap="round" />
        <path d="M52 188 C44 178 48 174 55 180 Z" />
      </g>
    </svg>
  );
}
