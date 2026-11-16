import React from "react";

export default function Era5RetortFlask({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Halo ring */}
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

      {/* Heating hearth / burner base under the retort */}
      <g stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke">
        {/* Tripod stand */}
        <line x1="45" y1="165" x2="35" y2="205" strokeLinecap="round" />
        <line x1="95" y1="165" x2="105" y2="205" strokeLinecap="round" />
        <line x1="70" y1="165" x2="70" y2="205" strokeLinecap="round" />
        <path d="M40 165 C55 168 85 168 100 165" strokeLinecap="round" />

        {/* Small gold flame under the retort bulb */}
        <path
          d="M70 198 C64 190 62 178 70 170 C78 178 76 190 70 198 Z"
          stroke="var(--color-gold)"
          strokeWidth="1.3"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx="70" cy="186" r="2" fill="var(--color-gold)" />
      </g>

      {/* Main Retort (spherical distillation vessel with arched delivery neck) */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Retort sphere body */}
        <path
          d="M50 148 C32 125 38 90 65 78 C92 65 118 85 110 115 C108 125 118 128 135 125 L180 142"
          strokeLinecap="round"
        />
        {/* Bottom curve of sphere */}
        <path
          d="M50 148 C60 160 82 160 96 148 C102 142 108 136 122 135 L178 152"
          strokeLinecap="round"
        />

        {/* Internal liquid level in retort */}
        <path
          d="M48 130 C65 134 85 134 98 128"
          stroke="var(--color-gold)"
          strokeWidth="1"
          strokeDasharray="2 3"
        />

        {/* Retort top stopper / vent */}
        <ellipse cx="68" cy="74" rx="8" ry="4" stroke="var(--color-gold)" strokeWidth="1.2" />
        <line x1="68" y1="74" x2="68" y2="66" stroke="var(--color-gold)" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Receiving Flask (Erlenmeyer / globular flask at right) */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Neck of receiver */}
        <path d="M168 136 L174 155" strokeLinecap="round" />
        <path d="M190 144 L185 160" strokeLinecap="round" />
        <ellipse cx="179" cy="140" rx="11" ry="5" stroke="var(--color-gold)" strokeWidth="1.2" />

        {/* Body of flask */}
        <path
          d="M174 155 L150 198 C146 205 152 208 160 208 L200 208 C208 208 212 205 208 198 L185 160"
          strokeLinejoin="round"
        />
        {/* Condensed elixir in flask */}
        <line x1="156" y1="195" x2="202" y2="195" stroke="var(--color-gold)" strokeWidth="1.2" strokeDasharray="2 3" />
        {/* Droplets forming at delivery tip */}
        <circle cx="179" cy="165" r="1.5" fill="var(--color-gold)" />
        <circle cx="179" cy="180" r="1.8" fill="var(--color-gold)" />
      </g>

      {/* Mineral / Herb crystal accent on bench */}
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke">
        <path d="M125 208 L132 195 L140 208 Z" />
        <line x1="132" y1="195" x2="132" y2="208" strokeWidth="0.8" />
      </g>
    </svg>
  );
}
