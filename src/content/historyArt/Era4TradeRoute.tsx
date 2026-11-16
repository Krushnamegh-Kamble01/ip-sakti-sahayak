import React from "react";

export default function Era4TradeRoute({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Background cartographic longitude / latitude arcs */}
      <circle
        cx="120"
        cy="120"
        r="95"
        stroke="var(--color-border)"
        strokeWidth="1"
        strokeDasharray="4 6"
        opacity="0.5"
        vectorEffect="non-scaling-stroke"
      />
      <ellipse
        cx="120"
        cy="120"
        rx="95"
        ry="35"
        stroke="var(--color-border)"
        strokeWidth="1"
        strokeDasharray="2 4"
        opacity="0.4"
        vectorEffect="non-scaling-stroke"
      />

      {/* Mountain silhouettes below the northern route */}
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none" opacity="0.7" vectorEffect="non-scaling-stroke">
        <path d="M40 175 L65 145 L85 170 L115 135 L145 175" strokeLinejoin="round" />
        <path d="M125 175 L155 140 L175 162 L195 148 L210 170" strokeLinejoin="round" />
      </g>

      {/* Sea waves below southern maritime route */}
      <g stroke="var(--color-ink)" strokeWidth="1" opacity="0.4" vectorEffect="non-scaling-stroke">
        <path d="M30 195 Q45 190 60 195 T90 195 T120 195 T150 195 T180 195 T210 195" />
      </g>

      {/* Main Curved Trade Route Line connecting the three hubs */}
      <path
        d="M48 135 C80 65 155 55 192 110"
        stroke="var(--color-gold)"
        strokeWidth="1.8"
        strokeDasharray="6 4"
        vectorEffect="non-scaling-stroke"
      />
      {/* Secondary branch line */}
      <path
        d="M120 72 C145 95 155 140 135 175"
        stroke="var(--color-gold)"
        strokeWidth="1.2"
        strokeDasharray="3 4"
        vectorEffect="non-scaling-stroke"
      />

      {/* Node 1 (Origin - West / Taxila / Ujjain) */}
      <g transform="translate(48, 135)">
        <circle cx="0" cy="0" r="12" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <circle cx="0" cy="0" r="6" stroke="var(--color-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <circle cx="0" cy="0" r="2.5" fill="var(--color-gold)" />
      </g>

      {/* Node 2 (Apex - Nalanda / Tibet / Central Asia) */}
      <g transform="translate(120, 72)">
        <circle cx="0" cy="0" r="14" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <circle cx="0" cy="0" r="7" stroke="var(--color-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <circle cx="0" cy="0" r="3" fill="var(--color-gold)" />
        {/* Subtle cardinal ray accents */}
        <line x1="0" y1="-18" x2="0" y2="-23" stroke="var(--color-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <line x1="0" y1="18" x2="0" y2="23" stroke="var(--color-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </g>

      {/* Node 3 (Destination - East / Silk Road / Baghdad / maritime East) */}
      <g transform="translate(192, 110)">
        <circle cx="0" cy="0" r="12" stroke="var(--color-ink)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <circle cx="0" cy="0" r="6" stroke="var(--color-gold)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <circle cx="0" cy="0" r="2.5" fill="var(--color-gold)" />
      </g>

      {/* Ancient navigation 4-point star at top right */}
      <g transform="translate(195, 45)">
        <path d="M0 -15 L3 -4 L14 0 L3 4 L0 15 L-3 4 L-14 0 L-3 -4 Z" stroke="var(--color-gold)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <circle cx="0" cy="0" r="1.5" fill="var(--color-gold)" />
      </g>
    </svg>
  );
}
