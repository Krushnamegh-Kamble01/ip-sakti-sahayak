import React from "react";

export default function ClosedBookSmall({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {/* Bound Volume / Closed Book in perspective */}
      <g transform="translate(35, 30)" stroke="var(--color-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        {/* Book Spine (Left rounded edge) */}
        <path
          d="M25 45 C15 45 15 165 25 165"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
        {/* Spine raised rib bands */}
        <line x1="17" y1="70" x2="25" y2="70" stroke="var(--color-gold)" strokeWidth="1.3" />
        <line x1="17" y1="105" x2="25" y2="105" stroke="var(--color-gold)" strokeWidth="1.3" />
        <line x1="17" y1="140" x2="25" y2="140" stroke="var(--color-gold)" strokeWidth="1.3" />

        {/* Front Cover Board */}
        <polygon points="25,45 145,25 150,145 25,165" strokeLinejoin="round" fill="none" />
        {/* Front Cover Gold Embossed Filigree Border */}
        <polygon
          points="32,52 138,34 142,138 32,156"
          stroke="var(--color-gold)"
          strokeWidth="1"
          strokeDasharray="3 3"
          fill="none"
        />

        {/* Central circular gold cover device */}
        <ellipse cx="87" cy="95" rx="14" ry="12" stroke="var(--color-gold)" strokeWidth="1.2" />
        <circle cx="87" cy="95" r="2.5" fill="var(--color-gold)" />

        {/* Book Paper Page Block (Gilded pages edge on right and bottom) */}
        <path
          d="M145 25 L165 35 L168 155 L150 145"
          strokeLinejoin="round"
        />
        <path
          d="M25 165 L45 175 L168 155"
          strokeLinejoin="round"
        />
        {/* Page striations */}
        <line x1="148" y1="45" x2="165" y2="55" stroke="var(--color-gold)" strokeWidth="0.9" opacity="0.7" />
        <line x1="149" y1="75" x2="166" y2="85" stroke="var(--color-gold)" strokeWidth="0.9" opacity="0.7" />
        <line x1="150" y1="105" x2="167" y2="115" stroke="var(--color-gold)" strokeWidth="0.9" opacity="0.7" />
        <line x1="150" y1="135" x2="167" y2="145" stroke="var(--color-gold)" strokeWidth="0.9" opacity="0.7" />

        {/* Silk ribbon bookmark hanging from pages */}
        <path
          d="M155 148 C160 170 140 185 145 200"
          stroke="var(--color-gold)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
