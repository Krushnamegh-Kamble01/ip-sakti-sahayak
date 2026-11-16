import React from "react";

export default function Era6SchoolTree({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Horizon ground line */}
      <line
        x1="20"
        y1="205"
        x2="220"
        y2="205"
        stroke="var(--color-border)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />

      {/* Traditional College / School Building (Left & Center) */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Foundation plinth / steps */}
        <rect x="25" y="196" width="130" height="9" stroke="var(--color-ink)" strokeWidth="1.4" />
        <line x1="20" y1="205" x2="160" y2="205" stroke="var(--color-gold)" strokeWidth="1.2" strokeLinecap="round" />

        {/* Building main wall */}
        <rect x="30" y="125" width="120" height="71" stroke="var(--color-ink)" strokeWidth="1.5" />

        {/* Classical Pediment (triangular roof gable) */}
        <polygon points="90,75 25,125 155,125" stroke="var(--color-ink)" strokeWidth="1.6" strokeLinejoin="round" fill="none" />
        {/* Inner gold pediment accent */}
        <polygon points="90,85 40,121 140,121" stroke="var(--color-gold)" strokeWidth="1" strokeOpacity="0.7" fill="none" />
        {/* Central circular emblem in pediment */}
        <circle cx="90" cy="106" r="6" stroke="var(--color-gold)" strokeWidth="1.2" />

        {/* Veranda Columns (Pillars) */}
        <line x1="45" y1="125" x2="45" y2="196" strokeWidth="1.4" />
        <line x1="70" y1="125" x2="70" y2="196" strokeWidth="1.4" />
        <line x1="110" y1="125" x2="110" y2="196" strokeWidth="1.4" />
        <line x1="135" y1="125" x2="135" y2="196" strokeWidth="1.4" />

        {/* Central Arched Doorway */}
        <path d="M80 196 L80 155 C80 148 100 148 100 155 L100 196" strokeWidth="1.5" />
        <path d="M84 156 C84 150 96 150 96 156" stroke="var(--color-gold)" strokeWidth="1" />

        {/* Flanking arched windows */}
        <path d="M52 165 L52 145 C52 140 63 140 63 145 L63 165 Z" strokeWidth="1.2" />
        <path d="M117 165 L117 145 C117 140 128 140 128 145 L128 165 Z" strokeWidth="1.2" />
      </g>

      {/* Leafy Tree growing beside the school building (Right) */}
      <g stroke="#4F6B4A" strokeWidth="1.4" fill="none" vectorEffect="non-scaling-stroke">
        {/* Tree Trunk */}
        <path
          d="M185 205 C185 180 180 155 185 130"
          stroke="var(--color-ink)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M190 205 C190 185 192 165 185 145"
          stroke="var(--color-ink)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Spreading botanical branches and foliage canopy */}
        <path d="M185 150 C165 135 155 110 168 95 C180 82 205 85 212 105 C218 120 205 142 185 148" strokeLinejoin="round" />
        <path d="M175 125 C160 110 162 88 178 78 C192 70 215 75 220 95 C224 112 212 125 195 130" strokeLinejoin="round" />
        
        {/* Leaf details with leaf-green accent */}
        <path d="M165 95 C155 85 160 75 170 82" strokeWidth="1.1" />
        <path d="M215 90 C225 82 230 92 222 100" strokeWidth="1.1" />
        <path d="M190 75 C190 62 200 62 200 75" stroke="var(--color-gold)" strokeWidth="1.1" />

        {/* Small herbal sapling near base */}
        <path d="M168 205 C168 195 162 190 156 192" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M162 191 C158 184 164 180 168 186 Z" strokeWidth="1" />
      </g>
    </svg>
  );
}
