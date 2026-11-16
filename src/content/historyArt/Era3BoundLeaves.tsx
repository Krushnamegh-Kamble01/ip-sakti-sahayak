import React from "react";

export default function Era3BoundLeaves({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Decorative background halo */}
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

      {/* Perspective stack of bound palm leaves (Grantha bundle) */}
      <g transform="translate(15, 60)">
        {/* Layer 5 (Bottom wooden cover board) */}
        <path
          d="M20 75 L180 75 L190 62 L30 62 Z"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <line x1="20" y1="75" x2="20" y2="82" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <line x1="180" y1="75" x2="180" y2="82" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <line x1="20" y1="82" x2="180" y2="82" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />

        {/* Stack of palm leaves (layered thin striations) */}
        <line x1="22" y1="58" x2="182" y2="58" stroke="var(--color-ink)" strokeWidth="1" opacity="0.6" vectorEffect="non-scaling-stroke" />
        <line x1="24" y1="52" x2="184" y2="52" stroke="var(--color-ink)" strokeWidth="1" opacity="0.7" vectorEffect="non-scaling-stroke" />
        <line x1="26" y1="46" x2="186" y2="46" stroke="var(--color-ink)" strokeWidth="1" opacity="0.6" vectorEffect="non-scaling-stroke" />
        <line x1="28" y1="40" x2="188" y2="40" stroke="var(--color-ink)" strokeWidth="1" opacity="0.7" vectorEffect="non-scaling-stroke" />
        <line x1="30" y1="34" x2="190" y2="34" stroke="var(--color-ink)" strokeWidth="1" opacity="0.6" vectorEffect="non-scaling-stroke" />

        {/* Top wooden cover board */}
        <path
          d="M32 28 L192 28 L202 12 L42 12 Z"
          stroke="var(--color-ink)"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
        />
        {/* Cover board bevel edge */}
        <line x1="32" y1="28" x2="32" y2="34" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <line x1="192" y1="28" x2="192" y2="34" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <line x1="32" y1="34" x2="192" y2="34" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />

        {/* Traditional carved border on top board */}
        <path
          d="M48 16 L188 16 L180 24 L40 24 Z"
          stroke="var(--color-gold)"
          strokeWidth="1"
          strokeOpacity="0.7"
          vectorEffect="non-scaling-stroke"
        />

        {/* Tied Binding Cord (Left wrap) */}
        <g stroke="var(--color-gold)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
          <line x1="72" y1="14" x2="62" y2="32" strokeLinecap="round" />
          <line x1="62" y1="32" x2="52" y2="82" strokeLinecap="round" />
        </g>

        {/* Tied Binding Cord (Right wrap & central knot) */}
        <g stroke="var(--color-gold)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
          <line x1="152" y1="14" x2="142" y2="32" strokeLinecap="round" />
          <line x1="142" y1="32" x2="132" y2="82" strokeLinecap="round" />
          
          {/* Knot and loop in the center of top cover */}
          <circle cx="112" cy="20" r="4" fill="none" />
          <path d="M108 20 C100 12 96 22 108 20 Z" />
          <path d="M116 20 C124 12 128 22 116 20 Z" />
          {/* Hanging cord tails */}
          <path d="M112 24 C110 38 102 46 95 56" strokeLinecap="round" />
          <path d="M114 24 C118 36 122 48 116 64" strokeLinecap="round" />
        </g>

        {/* Small medicinal herb leaf resting on the bundle */}
        <g stroke="#4F6B4A" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke">
          <path d="M145 10 C155 -5 170 -6 172 6 C168 18 152 20 145 10 Z" />
          <path d="M148 10 C158 0 168 2 172 6" strokeWidth="0.8" />
        </g>
      </g>
    </svg>
  );
}
