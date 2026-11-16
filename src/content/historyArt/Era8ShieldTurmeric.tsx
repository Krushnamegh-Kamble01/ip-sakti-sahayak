import React from "react";

export default function Era8ShieldTurmeric({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Subtle background security grid lines */}
      <circle
        cx="120"
        cy="120"
        r="95"
        stroke="var(--color-border)"
        strokeWidth="1"
        strokeDasharray="4 6"
        opacity="0.4"
        vectorEffect="non-scaling-stroke"
      />

      {/* Classical Protective Heraldic Shield Outline */}
      <g vectorEffect="non-scaling-stroke">
        {/* Outer Shield Boundary */}
        <path
          d="M52 40 L188 40 C188 40 192 115 180 155 C168 190 120 215 120 215 C120 215 72 190 60 155 C48 115 52 40 52 40 Z"
          stroke="var(--color-ink)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Inner Shield Gold Inset */}
        <path
          d="M60 48 L180 48 C180 48 184 115 174 150 C162 182 120 205 120 205 C120 205 78 182 66 150 C56 115 60 48 60 48 Z"
          stroke="var(--color-gold)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Top heraldic crown / rivet points */}
        <circle cx="70" cy="48" r="2" fill="var(--color-gold)" />
        <circle cx="120" cy="48" r="2.5" fill="var(--color-gold)" />
        <circle cx="170" cy="48" r="2" fill="var(--color-gold)" />
      </g>

      {/* Turmeric Botanical Drawing inside Shield (Curcuma longa) */}
      <g transform="translate(0, -6)" vectorEffect="non-scaling-stroke">
        {/* Main leaf stalk rising from rhizome */}
        <path
          d="M120 185 C120 150 118 105 120 65"
          stroke="var(--color-ink)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Broad Turmeric Leaf Blade */}
        <g stroke="#4F6B4A" strokeWidth="1.3" fill="none">
          {/* Main leaf blade outline */}
          <path d="M120 65 C100 80 88 115 98 145 C108 165 120 175 120 175 C120 175 132 165 142 145 C152 115 140 80 120 65 Z" />
          
          {/* Central midrib vein */}
          <line x1="120" y1="65" x2="120" y2="175" stroke="#4F6B4A" strokeWidth="1.1" />

          {/* Chevron lateral veins */}
          <path d="M120 85 Q110 92 103 100" strokeWidth="0.8" />
          <path d="M120 85 Q130 92 137 100" strokeWidth="0.8" />

          <path d="M120 105 Q108 114 99 125" strokeWidth="0.8" />
          <path d="M120 105 Q132 114 141 125" strokeWidth="0.8" />

          <path d="M120 125 Q112 135 103 148" strokeWidth="0.8" />
          <path d="M120 125 Q128 135 137 148" strokeWidth="0.8" />
        </g>

        {/* Characteristic Knobby Turmeric Rhizome Fingers at Base */}
        <g stroke="var(--color-gold)" strokeWidth="1.5" fill="none">
          {/* Central mother rhizome */}
          <path
            d="M106 182 C104 175 136 175 134 182 C138 192 134 198 120 200 C106 198 102 192 106 182 Z"
            strokeLinejoin="round"
          />
          {/* Annular rings / skin striations on rhizome */}
          <path d="M110 185 C116 188 124 188 130 185" strokeWidth="0.9" />
          <path d="M112 191 C116 194 124 194 128 191" strokeWidth="0.9" />

          {/* Left lateral rhizome finger */}
          <path
            d="M105 186 C94 186 86 194 92 200 C98 204 105 198 108 194"
            strokeLinecap="round"
          />
          <line x1="94" y1="192" x2="102" y2="194" strokeWidth="0.8" />

          {/* Right lateral rhizome finger */}
          <path
            d="M135 186 C146 186 154 194 148 200 C142 204 135 198 132 194"
            strokeLinecap="round"
          />
          <line x1="138" y1="192" x2="146" y2="194" strokeWidth="0.8" />

          {/* Tiny accent core in the rhizome */}
          <circle cx="120" cy="188" r="2" fill="var(--color-gold)" />
        </g>
      </g>
    </svg>
  );
}
