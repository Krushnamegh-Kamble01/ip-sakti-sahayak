import React from "react";

export default function Era1SunHerb({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Sun disk & radiating solar lines at the top */}
      <circle
        cx="120"
        cy="55"
        r="24"
        stroke="var(--color-gold)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx="120"
        cy="55"
        r="14"
        stroke="var(--color-gold)"
        strokeWidth="1"
        strokeDasharray="2 3"
        vectorEffect="non-scaling-stroke"
      />
      {/* Tiny gold core accent */}
      <circle cx="120" cy="55" r="3" fill="var(--color-gold)" />

      {/* Radiant sun rays */}
      <g stroke="var(--color-gold)" strokeWidth="1.2" strokeLinecap="round" vectorEffect="non-scaling-stroke">
        <line x1="120" y1="20" x2="120" y2="10" />
        <line x1="120" y1="90" x2="120" y2="100" />
        <line x1="85" y1="55" x2="75" y2="55" />
        <line x1="155" y1="55" x2="165" y2="55" />
        <line x1="95" y1="30" x2="88" y2="23" />
        <line x1="145" y1="30" x2="152" y2="23" />
        <line x1="95" y1="80" x2="88" y2="87" />
        <line x1="145" y1="80" x2="152" y2="87" />
      </g>

      {/* Main central botanical stem rising from earth */}
      <path
        d="M120 220 C120 175 116 130 120 98"
        stroke="var(--color-ink)"
        strokeWidth="1.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Lateral stems */}
      <path
        d="M120 180 C100 168 82 165 62 170"
        stroke="var(--color-ink)"
        strokeWidth="1.3"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M120 150 C140 138 160 142 178 150"
        stroke="var(--color-ink)"
        strokeWidth="1.3"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M120 125 C105 112 90 115 76 122"
        stroke="var(--color-ink)"
        strokeWidth="1.2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Delicate botanical leaves with leaf-green accent */}
      <g stroke="#4F6B4A" strokeWidth="1.3" fill="none" vectorEffect="non-scaling-stroke">
        {/* Bottom left leaf */}
        <path d="M62 170 C46 150 44 134 58 126 C72 130 78 152 62 170 Z" />
        <path d="M60 166 C54 148 53 134 58 126" strokeWidth="0.8" />
        
        {/* Right middle leaf */}
        <path d="M178 150 C194 132 196 116 182 108 C168 112 164 134 178 150 Z" />
        <path d="M180 146 C186 128 187 114 182 108" strokeWidth="0.8" />

        {/* Upper left leaf */}
        <path d="M76 122 C64 106 66 94 76 88 C88 92 90 108 76 122 Z" />

        {/* Terminal top sprig leaves reaching toward the sun */}
        <path d="M120 98 C112 84 116 74 120 70 C124 74 128 84 120 98 Z" />
      </g>

      {/* Ground root line */}
      <path
        d="M95 220 C110 220 130 220 145 220"
        stroke="var(--color-gold)"
        strokeWidth="1.2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
