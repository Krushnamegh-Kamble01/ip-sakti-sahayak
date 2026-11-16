import React from "react";

export default function Era2ManuscriptMortar({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Palm-leaf Manuscript Folio (Upper diagonal composition) */}
      <g transform="rotate(-6 120 75)">
        {/* Main outer folio rectangle */}
        <rect
          x="20"
          y="42"
          width="190"
          height="46"
          rx="3"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        {/* Inner gold margin line */}
        <rect
          x="24"
          y="46"
          width="182"
          height="38"
          rx="2"
          stroke="var(--color-gold)"
          strokeWidth="0.8"
          strokeOpacity="0.7"
          vectorEffect="non-scaling-stroke"
        />
        {/* Binding cord holes (vedha) */}
        <circle cx="58" cy="65" r="4" stroke="var(--color-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <circle cx="58" cy="65" r="1.5" fill="var(--color-gold)" />
        <circle cx="168" cy="65" r="4" stroke="var(--color-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <circle cx="168" cy="65" r="1.5" fill="var(--color-gold)" />
        
        {/* Abstract Sanskrit script lines */}
        <g stroke="var(--color-ink)" strokeWidth="1" strokeLinecap="round" opacity="0.75" vectorEffect="non-scaling-stroke">
          <line x1="32" y1="56" x2="48" y2="56" />
          <line x1="32" y1="65" x2="46" y2="65" />
          <line x1="32" y1="74" x2="50" y2="74" />

          <line x1="72" y1="56" x2="152" y2="56" />
          <line x1="72" y1="65" x2="148" y2="65" />
          <line x1="72" y1="74" x2="154" y2="74" />

          <line x1="178" y1="56" x2="198" y2="56" />
          <line x1="178" y1="65" x2="195" y2="65" />
          <line x1="178" y1="74" x2="192" y2="74" />
        </g>

        {/* Binding cord looping through the left hole */}
        <path
          d="M58 46 L58 36 C58 30 70 30 70 36 L70 46"
          stroke="var(--color-gold)"
          strokeWidth="1.2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>

      {/* Stone Mortar and Pestle (Lower composition) */}
      <g transform="translate(18, 20)">
        {/* Pestle angled into mortar */}
        <g transform="rotate(-30 115 140)">
          <path
            d="M110 82 C108 78 122 78 120 82 L118 165 C118 175 110 175 110 165 Z"
            stroke="var(--color-ink)"
            strokeWidth="1.5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          <line x1="110" y1="88" x2="120" y2="88" stroke="var(--color-gold)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </g>

        {/* Mortar Body */}
        <path
          d="M58 140 C58 185 80 200 115 200 C150 200 172 185 172 140"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        {/* Rim ellipse */}
        <ellipse
          cx="115"
          cy="140"
          rx="57"
          ry="15"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <ellipse
          cx="115"
          cy="140"
          rx="50"
          ry="11"
          stroke="var(--color-gold)"
          strokeWidth="0.9"
          strokeDasharray="2 3"
          vectorEffect="non-scaling-stroke"
        />
        
        {/* Foot / Base */}
        <path
          d="M90 200 L84 210 L146 210 L140 200"
          stroke="var(--color-ink)"
          strokeWidth="1.4"
          vectorEffect="non-scaling-stroke"
        />
        <line x1="80" y1="210" x2="150" y2="210" stroke="var(--color-gold)" strokeWidth="1.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />

        {/* Fresh herbal sprig at base */}
        <g stroke="#4F6B4A" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke">
          <path d="M55 205 C42 195 30 196 22 194" strokeLinecap="round" />
          <path d="M42 198 C34 186 38 180 46 186 Z" />
          <path d="M32 196 C24 188 26 182 32 188 Z" />
        </g>
      </g>
    </svg>
  );
}
