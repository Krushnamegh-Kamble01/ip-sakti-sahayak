import React from "react";

export default function HistoryHeroBanner({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Background delicate halo & horizontal decorative cord */}
      <circle
        cx="210"
        cy="80"
        r="75"
        stroke="var(--color-border)"
        strokeWidth="1"
        strokeDasharray="4 6"
        opacity="0.5"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1="20"
        y1="80"
        x2="400"
        y2="80"
        stroke="var(--color-gold)"
        strokeWidth="0.8"
        strokeDasharray="2 4"
        opacity="0.4"
        vectorEffect="non-scaling-stroke"
      />

      {/* Stack of Sacred Palm-Leaf Manuscripts (Grantha bundle) in perspective */}
      <g transform="translate(45, 25)" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Lower wooden cover board */}
        <polygon points="10,95 300,95 315,75 25,75" strokeWidth="1.6" strokeLinejoin="round" fill="none" />
        <line x1="10" y1="95" x2="10" y2="104" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="300" y1="95" x2="300" y2="104" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="10" y1="104" x2="300" y2="104" strokeWidth="1.5" strokeLinecap="round" />

        {/* Stack of striated palm-leaf edges */}
        <line x1="12" y1="70" x2="302" y2="70" stroke="var(--color-ink)" strokeWidth="1" opacity="0.6" />
        <line x1="15" y1="62" x2="305" y2="62" stroke="var(--color-ink)" strokeWidth="1" opacity="0.7" />
        <line x1="18" y1="54" x2="308" y2="54" stroke="var(--color-ink)" strokeWidth="1" opacity="0.6" />
        <line x1="21" y1="46" x2="311" y2="46" stroke="var(--color-ink)" strokeWidth="1" opacity="0.7" />
        <line x1="24" y1="38" x2="314" y2="38" stroke="var(--color-ink)" strokeWidth="1" opacity="0.6" />

        {/* Top carved wooden cover board (Patli) */}
        <polygon points="26,32 316,32 330,12 40,12" strokeWidth="1.6" strokeLinejoin="round" fill="none" />
        <line x1="26" y1="32" x2="26" y2="38" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="316" y1="32" x2="316" y2="38" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="26" y1="38" x2="316" y2="38" strokeWidth="1.4" strokeLinecap="round" />

        {/* Traditional carved border on cover board */}
        <polygon
          points="40,16 322,16 312,28 30,28"
          stroke="var(--color-gold)"
          strokeWidth="1"
          strokeOpacity="0.75"
          fill="none"
        />

        {/* Traditional Binding Cord - Left Wrap */}
        <g stroke="var(--color-gold)" strokeWidth="1.6" vectorEffect="non-scaling-stroke">
          <line x1="75" y1="14" x2="65" y2="36" strokeLinecap="round" />
          <line x1="65" y1="36" x2="52" y2="104" strokeLinecap="round" />
        </g>

        {/* Traditional Binding Cord - Right Wrap */}
        <g stroke="var(--color-gold)" strokeWidth="1.6" vectorEffect="non-scaling-stroke">
          <line x1="255" y1="14" x2="245" y2="36" strokeLinecap="round" />
          <line x1="245" y1="36" x2="232" y2="104" strokeLinecap="round" />
        </g>

        {/* Center knotted binding loop and trailing cords */}
        <g stroke="var(--color-gold)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
          <circle cx="160" cy="22" r="5" fill="none" />
          <circle cx="160" cy="22" r="2" fill="var(--color-gold)" />
          <path d="M155 22 C145 10 138 24 155 22 Z" />
          <path d="M165 22 C175 10 182 24 165 22 Z" />
          {/* Cascading cord ends */}
          <path d="M160 27 C155 45 142 55 130 68" strokeLinecap="round" />
          <path d="M162 27 C168 45 175 62 165 80" strokeLinecap="round" />
        </g>

        {/* Single open palm-leaf folio peeking out from the bundle */}
        <g transform="rotate(-3 170 50)">
          <line x1="50" y1="50" x2="280" y2="50" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="2 3" />
          <circle cx="100" cy="50" r="3" stroke="var(--color-gold)" strokeWidth="1" />
          <circle cx="230" cy="50" r="3" stroke="var(--color-gold)" strokeWidth="1" />
        </g>
      </g>

      {/* Graceful Medicinal Herb Sprig resting across the manuscript */}
      <g stroke="#4F6B4A" strokeWidth="1.4" fill="none" vectorEffect="non-scaling-stroke">
        {/* Curving green stem */}
        <path
          d="M60 135 C110 120 180 85 240 30"
          stroke="var(--color-ink)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Herb leaves */}
        <path d="M105 122 C90 108 95 95 110 98 C122 102 120 118 105 122 Z" />
        <path d="M145 98 C160 84 172 88 168 100 C162 110 148 106 145 98 Z" />
        <path d="M185 68 C172 54 176 42 190 45 C200 48 198 62 185 68 Z" />

        {/* Small golden medicinal berries at stem joints */}
        <circle cx="106" cy="122" r="3" stroke="var(--color-gold)" strokeWidth="1.2" />
        <circle cx="106" cy="122" r="1.2" fill="var(--color-gold)" />

        <circle cx="146" cy="98" r="3" stroke="var(--color-gold)" strokeWidth="1.2" />
        <circle cx="146" cy="98" r="1.2" fill="var(--color-gold)" />

        {/* Terminal leaf bud */}
        <path d="M240 30 C252 20 256 12 245 14 C236 16 235 25 240 30 Z" stroke="var(--color-gold)" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
