import React from "react";

export default function LineLeafSprout({
  direction = "right",
  className = "w-6 h-6",
}: {
  direction?: "left" | "right";
  className?: string;
}) {
  const isLeft = direction === "left";
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        display: "block",
        transform: isLeft ? "scaleX(-1)" : undefined,
      }}
      aria-hidden="true"
    >
      {/* Node attachment point at origin (x=0) */}
      <circle cx="2" cy="20" r="2" fill="var(--color-gold)" />

      {/* Sprouting botanical branch */}
      <path
        d="M2 20 C10 20 18 15 28 8"
        stroke="var(--color-ink)"
        strokeWidth="1.4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Small leaf 1 (Upper) */}
      <path
        d="M14 18 C16 10 26 10 24 18 C20 22 16 22 14 18 Z"
        stroke="#4F6B4A"
        strokeWidth="1.2"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />

      {/* Small leaf 2 (Terminal) */}
      <path
        d="M28 8 C35 4 38 12 32 15 C26 16 26 10 28 8 Z"
        stroke="var(--color-gold)"
        strokeWidth="1.2"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="32" cy="11" r="1.2" fill="var(--color-gold)" />
    </svg>
  );
}
