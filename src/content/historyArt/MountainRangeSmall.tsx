import React from "react";

export default function MountainRangeSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Background celestial arc / sun over Himalayan passes */}
      <circle
        cx="120"
        cy="80"
        r="18"
        stroke="var(--color-gold)"
        strokeWidth="1.2"
        strokeDasharray="2 3"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="120" cy="80" r="2.5" fill="var(--color-gold)" />

      {/* Layer 1: Majestic Distant Himalayan Peaks (Center-Apex) */}
      <g stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Main central high peak */}
        <polygon points="120,65 168,160 72,160" strokeLinejoin="round" fill="none" />
        {/* Ridge shadow spine */}
        <line x1="120" y1="65" x2="114" y2="160" stroke="var(--color-gold)" strokeWidth="1.2" />
        {/* Snowline hatchings */}
        <line x1="108" y1="92" x2="120" y2="92" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.6" />
        <line x1="102" y1="112" x2="118" y2="112" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.6" />
        <line x1="96" y1="132" x2="116" y2="132" stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.6" />
      </g>

      {/* Layer 2: Flanking Mountain Ridges */}
      <g stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke">
        {/* Left peak */}
        <polygon points="62,95 105,175 20,175" strokeLinejoin="round" fill="none" />
        <line x1="62" y1="95" x2="58" y2="175" stroke="var(--color-gold)" strokeWidth="1" />

        {/* Right peak */}
        <polygon points="178,88 225,175 135,175" strokeLinejoin="round" fill="none" />
        <line x1="178" y1="88" x2="174" y2="175" stroke="var(--color-gold)" strokeWidth="1" />
      </g>

      {/* Foreground Mountain Foothills with Alpine Herb Sprig */}
      <g stroke="#4F6B4A" strokeWidth="1.3" fill="none" vectorEffect="non-scaling-stroke">
        {/* Low pass / valley curve */}
        <path d="M15 190 Q65 170 120 185 T225 180" strokeLinecap="round" />
        
        {/* Alpine medicinal herb sprig in the mountain valley */}
        <path d="M120 185 C120 162 118 145 120 135" stroke="var(--color-ink)" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M120 152 C110 144 104 148 112 156 Z" />
        <path d="M120 145 C130 137 136 141 128 149 Z" />
        <circle cx="120" cy="133" r="2" fill="var(--color-gold)" />
      </g>

      {/* Base baseline */}
      <line x1="20" y1="200" x2="220" y2="200" stroke="var(--color-border)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
