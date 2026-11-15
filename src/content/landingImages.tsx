import React from "react";
import Image from "next/image";

export interface LandingImageSlot {
  id: string;
  title: string;
  botanicalName?: string;
  alt: string;
  credit: string;
  photoPath?: string | null;
  component: React.ComponentType<{ className?: string }>;
}

/* ──────────────────────────────────────────────────────────────────────────
   1. ASHWAGANDHA (Withania somnifera)
   Recognisable feature: papery calyx lanterns enclosing ripe red-gold berries.
   ────────────────────────────────────────────────────────────────────────── */
export function AshwagandhaSvg({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Delicate background halo ring */}
      <circle cx="160" cy="160" r="145" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />
      
      {/* Main central stem */}
      <path
        d="M160 290 C160 210 150 140 175 45"
        stroke="var(--color-ink)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Branching lateral stems */}
      <path d="M156 220 C130 195 105 190 75 195" stroke="var(--color-ink)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M160 170 C190 150 220 155 245 165" stroke="var(--color-ink)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M165 115 C140 95 115 100 90 110" stroke="var(--color-ink)" strokeWidth="1.3" strokeLinecap="round" />

      {/* Ovate leaves with fine veins */}
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none">
        {/* Left lower leaf */}
        <path d="M75 195 C55 170 50 145 65 130 C85 135 95 165 75 195 Z" />
        <path d="M72 190 C66 165 64 145 65 130" strokeWidth="0.8" />
        <path d="M68 165 Q60 160 56 162" strokeWidth="0.7" />
        <path d="M70 150 Q63 145 60 148" strokeWidth="0.7" />

        {/* Right middle leaf */}
        <path d="M245 165 C265 140 270 115 255 100 C235 105 225 135 245 165 Z" />
        <path d="M248 160 C254 135 256 115 255 100" strokeWidth="0.8" />
        <path d="M252 135 Q260 130 264 132" strokeWidth="0.7" />

        {/* Top left leaf */}
        <path d="M90 110 C75 85 75 60 90 50 C105 60 110 85 90 110 Z" />
        {/* Terminal top leaf */}
        <path d="M175 45 C165 25 180 15 190 20 C195 35 185 45 175 45 Z" />
      </g>

      {/* Papery calyx husk 1 (Lower central) */}
      <g transform="translate(135, 190)">
        <path
          d="M25 0 C45 15 50 45 25 55 C0 45 5 15 25 0 Z"
          stroke="var(--color-gold)"
          strokeWidth="1.5"
          fill="var(--color-ivory)"
        />
        {/* Calyx ribbing */}
        <path d="M25 0 C30 20 30 40 25 55" stroke="var(--color-gold)" strokeWidth="0.9" strokeDasharray="1 2" />
        <path d="M25 0 C15 15 10 38 25 55" stroke="var(--color-gold)" strokeWidth="0.8" />
        <path d="M25 0 C35 15 40 38 25 55" stroke="var(--color-gold)" strokeWidth="0.8" />
        {/* Seed Berry glowing inside */}
        <circle cx="25" cy="32" r="10" stroke="var(--color-gold)" strokeWidth="1.5" fill="#B8923A" fillOpacity="0.25" />
        <circle cx="23" cy="30" r="3" fill="#B8923A" />
      </g>

      {/* Papery calyx husk 2 (Upper right) */}
      <g transform="translate(195, 125)">
        <path
          d="M18 0 C32 10 36 32 18 42 C0 32 4 10 18 0 Z"
          stroke="var(--color-gold)"
          strokeWidth="1.4"
          fill="var(--color-ivory)"
        />
        <path d="M18 0 C22 15 22 30 18 42" stroke="var(--color-gold)" strokeWidth="0.7" strokeDasharray="1 2" />
        <circle cx="18" cy="24" r="8" stroke="var(--color-gold)" strokeWidth="1.2" fill="#B8923A" fillOpacity="0.2" />
      </g>

      {/* Papery calyx husk 3 (Upper left) */}
      <g transform="translate(110, 85)">
        <path
          d="M16 0 C28 8 32 26 16 34 C0 26 4 8 16 0 Z"
          stroke="var(--color-gold)"
          strokeWidth="1.3"
          fill="var(--color-ivory)"
        />
        <circle cx="16" cy="19" r="6" stroke="var(--color-gold)" strokeWidth="1.1" fill="#B8923A" fillOpacity="0.2" />
      </g>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   2. TULSI (Ocimum tenuiflorum / sanctum)
   Recognisable feature: serrated opposite aromatic leaves and erect terminal floral spike.
   ────────────────────────────────────────────────────────────────────────── */
export function TulsiSvg({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="160" cy="160" r="145" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />

      {/* Main quad stem */}
      <path d="M160 295 L160 55" stroke="var(--color-ink)" strokeWidth="1.8" strokeLinecap="round" />

      {/* Side branching stems */}
      <path d="M160 230 C130 220 100 225 80 235" stroke="var(--color-ink)" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M160 230 C190 220 220 225 240 235" stroke="var(--color-ink)" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M160 170 C135 160 110 162 90 170" stroke="var(--color-ink)" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M160 170 C185 160 210 162 230 170" stroke="var(--color-ink)" strokeWidth="1.2" strokeLinecap="round" />

      {/* Serrated Leaves */}
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none">
        {/* Lower Left Leaf with dentate edges */}
        <path d="M80 235 C55 230 40 205 50 185 C75 190 85 215 80 235 Z" />
        <path d="M78 230 C65 210 58 198 50 185" strokeWidth="0.8" />

        {/* Lower Right Leaf */}
        <path d="M240 235 C265 230 280 205 270 185 C245 190 235 215 240 235 Z" />
        <path d="M242 230 C255 210 262 198 270 185" strokeWidth="0.8" />

        {/* Upper Left Leaf */}
        <path d="M90 170 C70 160 60 140 70 125 C90 130 95 150 90 170 Z" />
        {/* Upper Right Leaf */}
        <path d="M230 170 C250 160 260 140 250 125 C230 130 225 150 230 170 Z" />
      </g>

      {/* Terminal Flowering Inflorescence Spike (Manjari / Thyrsus) */}
      <g stroke="var(--color-gold)" strokeWidth="1.3" fill="none">
        {/* Central spike tip */}
        <line x1="160" y1="125" x2="160" y2="40" strokeWidth="1.2" />

        {/* Whorls of tiny flowers (verticillasters) */}
        {[115, 100, 85, 70, 55, 42].map((y, idx) => (
          <g key={idx}>
            {/* Left flowerette & calyx */}
            <path d={`M160 ${y} Q148 ${y - 4} 144 ${y - 1}`} strokeLinecap="round" />
            <circle cx="142" cy={y - 1} r="2.2" fill="#B8923A" />
            {/* Right flowerette & calyx */}
            <path d={`M160 ${y} Q172 ${y - 4} 176 ${y - 1}`} strokeLinecap="round" />
            <circle cx="178" cy={y - 1} r="2.2" fill="#B8923A" />
            {/* Center pair */}
            <circle cx="160" cy={y - 3} r="1.8" fill="var(--color-ivory)" strokeWidth="1" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   3. NEEM (Azadirachta indica)
   Recognisable feature: pinnately compound leaves with asymmetric curved falcate serrated leaflets.
   ────────────────────────────────────────────────────────────────────────── */
export function NeemSvg({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="160" cy="160" r="145" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />

      {/* Compound rachis stem gracefully curved */}
      <path
        d="M95 285 C120 220 155 150 225 55"
        stroke="var(--color-ink)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Pairs of falcate, curved, serrated leaflets */}
      <g stroke="#4F6B4A" strokeWidth="1.2" fill="none">
        {/* Pair 1 (Bottom) */}
        <path d="M110 245 C80 255 55 240 60 215 C75 220 95 235 110 245 Z" />
        <path d="M118 238 C145 255 170 245 175 225 C155 225 135 232 118 238 Z" />

        {/* Pair 2 */}
        <path d="M130 200 C100 205 75 190 85 168 C102 175 118 190 130 200 Z" />
        <path d="M140 190 C170 200 195 190 198 170 C178 172 158 182 140 190 Z" />

        {/* Pair 3 */}
        <path d="M152 155 C125 155 105 140 115 120 C130 128 142 145 152 155 Z" />
        <path d="M165 145 C195 150 215 138 215 120 C198 125 180 135 165 145 Z" />

        {/* Pair 4 (Near apex) */}
        <path d="M180 110 C155 108 140 92 150 78 C164 85 173 100 180 110 Z" />
        <path d="M192 100 C220 102 235 88 232 72 C215 78 202 90 192 100 Z" />

        {/* Terminal Leaflet */}
        <path d="M225 55 C230 35 245 28 250 35 C248 48 238 52 225 55 Z" />
      </g>

      {/* Hanging cluster of Neem drupes (berries) */}
      <g stroke="var(--color-gold)" strokeWidth="1.3" fill="none">
        <path d="M135 210 Q145 235 150 260" strokeWidth="1" strokeDasharray="2 2" />
        <path d="M145 235 Q135 250 130 270" strokeWidth="0.9" />

        {/* Oval drupes */}
        <ellipse cx="150" cy="265" rx="7" ry="11" stroke="var(--color-gold)" fill="#B8923A" fillOpacity="0.2" transform="rotate(10 150 265)" />
        <ellipse cx="130" cy="275" rx="6" ry="9" stroke="var(--color-gold)" fill="#B8923A" fillOpacity="0.15" transform="rotate(-15 130 275)" />
      </g>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   4. TURMERIC (Curcuma longa)
   Recognisable feature: broad parallel-veined leaves above, segmented golden finger rhizome below.
   ────────────────────────────────────────────────────────────────────────── */
export function TurmericSvg({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="160" cy="160" r="145" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />

      {/* Tall central leaf sheath stem */}
      <path d="M160 210 L160 50" stroke="var(--color-ink)" strokeWidth="1.8" strokeLinecap="round" />

      {/* Broad lanceolate leaves with prominent parallel oblique veins */}
      <g stroke="#4F6B4A" strokeWidth="1.3" fill="none">
        {/* Left broad leaf */}
        <path d="M160 170 C110 150 70 100 80 40 C120 70 145 120 160 170 Z" />
        <path d="M160 170 C125 115 100 70 80 40" strokeWidth="1" />
        {/* Parallel venation */}
        <path d="M142 145 Q125 130 110 135" strokeWidth="0.7" />
        <path d="M128 120 Q110 105 95 110" strokeWidth="0.7" />
        <path d="M110 90 Q95 75 88 80" strokeWidth="0.7" />

        {/* Right broad leaf */}
        <path d="M160 180 C210 160 250 110 240 50 C200 80 175 130 160 180 Z" />
        <path d="M160 180 C195 125 220 80 240 50" strokeWidth="1" />
        <path d="M178 155 Q195 140 210 145" strokeWidth="0.7" />
        <path d="M192 130 Q210 115 225 120" strokeWidth="0.7" />
      </g>

      {/* Knobby Segmented Rhizome (Haldi Ganth) at base */}
      <g stroke="var(--color-gold)" strokeWidth="1.6" fill="var(--color-ivory)">
        {/* Mother bulb */}
        <path
          d="M130 230 C120 215 150 205 180 215 C200 225 205 250 185 265 C160 275 135 260 130 230 Z"
          fill="#B8923A"
          fillOpacity="0.15"
        />
        {/* Lateral finger 1 (Left) */}
        <path
          d="M130 235 C100 235 75 245 70 260 C75 272 105 268 135 255 Z"
          fill="#B8923A"
          fillOpacity="0.2"
        />
        {/* Lateral finger 2 (Right) */}
        <path
          d="M185 245 C215 240 240 250 245 265 C240 278 210 275 180 265 Z"
          fill="#B8923A"
          fillOpacity="0.2"
        />
        {/* Downward thumb */}
        <path
          d="M150 265 C145 285 165 295 175 288 C180 275 175 265 165 265 Z"
          fill="#B8923A"
          fillOpacity="0.2"
        />

        {/* Ringed segment lines on rhizome */}
        <g stroke="var(--color-gold)" strokeWidth="1" opacity="0.8">
          <path d="M140 222 C148 226 155 226 165 222" />
          <path d="M145 240 C155 246 168 246 178 240" />
          <path d="M100 243 C105 250 108 258 105 265" />
          <path d="M205 246 C210 252 212 260 208 268" />
        </g>

        {/* Fibrous rootlets */}
        <path d="M75 265 Q65 280 60 295" stroke="var(--color-muted)" strokeWidth="0.8" />
        <path d="M165 292 Q162 302 160 310" stroke="var(--color-muted)" strokeWidth="0.8" />
        <path d="M238 272 Q245 285 250 298" stroke="var(--color-muted)" strokeWidth="0.8" />
      </g>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   5. BRAHMI (Bacopa monnieri)
   Recognisable feature: succulent rounded obovate leaves on trailing creeping stems, tiny solitary flowers.
   ────────────────────────────────────────────────────────────────────────── */
export function BrahmiSvg({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="160" cy="160" r="145" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />

      {/* Creeping, undulating stoloniferous stem */}
      <path
        d="M50 240 C85 245 110 210 145 215 C185 220 205 160 240 145 C265 135 285 110 295 90"
        stroke="var(--color-ink)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Lower rooting nodes */}
      <path d="M95 235 C92 250 88 265 85 275" stroke="var(--color-muted)" strokeWidth="0.9" strokeDasharray="2 2" />
      <path d="M165 210 C162 230 160 245 158 260" stroke="var(--color-muted)" strokeWidth="0.9" strokeDasharray="2 2" />

      {/* Fleshy, spoon-shaped, obovate paired leaves */}
      <g stroke="#4F6B4A" strokeWidth="1.3" fill="none">
        {/* Node 1 Pair */}
        <path d="M85 235 C70 215 80 195 95 205 C100 220 95 230 85 235 Z" fill="#4F6B4A" fillOpacity="0.08" />
        <path d="M95 235 C110 250 130 245 125 230 C115 220 102 225 95 235 Z" fill="#4F6B4A" fillOpacity="0.08" />

        {/* Node 2 Pair */}
        <path d="M145 215 C130 190 142 170 158 180 C162 195 155 210 145 215 Z" fill="#4F6B4A" fillOpacity="0.08" />
        <path d="M152 215 C168 230 190 220 182 205 C172 198 160 205 152 215 Z" fill="#4F6B4A" fillOpacity="0.08" />

        {/* Node 3 Pair */}
        <path d="M205 170 C190 145 205 130 220 140 C225 152 218 165 205 170 Z" fill="#4F6B4A" fillOpacity="0.08" />
        <path d="M212 170 C230 185 248 175 240 160 C230 152 218 160 212 170 Z" fill="#4F6B4A" fillOpacity="0.08" />

        {/* Terminal tip pair */}
        <path d="M275 110 C265 90 278 80 290 90 C292 100 285 108 275 110 Z" fill="#4F6B4A" fillOpacity="0.08" />
      </g>

      {/* Tiny solitary 5-petaled flowers on slender axillary stalks */}
      <g stroke="var(--color-gold)" strokeWidth="1.2" fill="none">
        {/* Flower stalk 1 */}
        <path d="M148 200 L135 150" strokeWidth="0.9" />
        <g transform="translate(135, 150)">
          <circle cx="0" cy="0" r="2.5" fill="#B8923A" />
          <path d="M0 -7 C3 -4 3 4 0 7 C-3 4 -3 -4 0 -7" stroke="var(--color-gold)" />
          <path d="M-7 0 C-4 3 4 3 7 0 C4 -3 -4 -3 -7 0" stroke="var(--color-gold)" />
          <path d="M-5 -5 C-1 -2 2 -1 5 5" stroke="var(--color-gold)" strokeWidth="0.8" />
        </g>

        {/* Flower stalk 2 */}
        <path d="M210 155 L225 115" strokeWidth="0.9" />
        <g transform="translate(225, 115)">
          <circle cx="0" cy="0" r="2" fill="#B8923A" />
          <path d="M0 -6 C2 -3 2 3 0 6 C-2 3 -2 -3 0 -6" stroke="var(--color-gold)" />
          <path d="M-6 0 C-3 2 3 2 6 0 C3 -2 -3 -2 -6 0" stroke="var(--color-gold)" />
        </g>
      </g>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   6. AMLA (Phyllanthus emblica)
   Recognisable feature: feathery branchlet with dense linear leaflets and round 6-ribbed fruits.
   ────────────────────────────────────────────────────────────────────────── */
export function AmlaSvg({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="160" cy="160" r="145" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />

      {/* Woody twig branch */}
      <path d="M70 270 C110 230 160 160 220 50" stroke="var(--color-ink)" strokeWidth="2" strokeLinecap="round" />

      {/* Two secondary feathery leaf-bearing branchlets */}
      <path d="M115 210 C140 180 180 155 240 140" stroke="var(--color-ink)" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M150 155 C180 120 215 95 270 80" stroke="var(--color-ink)" strokeWidth="1.1" strokeLinecap="round" />

      {/* Dense small oblong leaflets closely set in two ranks */}
      <g stroke="#4F6B4A" strokeWidth="1.1" fill="none">
        {/* Leaflets on main branchlet 1 */}
        {[135, 150, 165, 180, 195, 210, 225].map((x, idx) => (
          <g key={idx}>
            <line x1={x} y1={190 - idx * 7} x2={x - 8} y2={175 - idx * 7} strokeLinecap="round" />
            <line x1={x + 3} y1={193 - idx * 7} x2={x + 11} y2={208 - idx * 7} strokeLinecap="round" />
          </g>
        ))}

        {/* Leaflets on branchlet 2 */}
        {[170, 185, 200, 215, 230, 245].map((x, idx) => (
          <g key={idx}>
            <line x1={x} y1={140 - idx * 8} x2={x - 7} y2={126 - idx * 8} strokeLinecap="round" />
            <line x1={x + 3} y1={143 - idx * 8} x2={x + 10} y2={157 - idx * 8} strokeLinecap="round" />
          </g>
        ))}
      </g>

      {/* Round 6-grooved Amla fruits attached to the woody stem */}
      <g stroke="var(--color-gold)" strokeWidth="1.6" fill="var(--color-ivory)">
        {/* Primary Amla fruit (Center) */}
        <circle cx="130" cy="205" r="26" fill="#B8923A" fillOpacity="0.15" />
        {/* 6 subtle vertical segments/ribs */}
        <path d="M130 179 C120 190 120 220 130 231" stroke="var(--color-gold)" strokeWidth="1" />
        <path d="M130 179 C140 190 140 220 130 231" stroke="var(--color-gold)" strokeWidth="1" />
        <line x1="130" y1="179" x2="130" y2="231" stroke="var(--color-gold)" strokeWidth="0.8" strokeDasharray="1 2" />
        {/* Calyx attachment */}
        <circle cx="130" cy="180" r="3" fill="#B8923A" strokeWidth="1" />

        {/* Secondary Amla fruit (Higher) */}
        <circle cx="172" cy="138" r="20" fill="#B8923A" fillOpacity="0.18" />
        <path d="M172 118 C165 125 165 151 172 158" stroke="var(--color-gold)" strokeWidth="0.9" />
        <path d="M172 118 C179 125 179 151 172 158" stroke="var(--color-gold)" strokeWidth="0.9" />
        <circle cx="172" cy="119" r="2.5" fill="#B8923A" strokeWidth="1" />
      </g>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   7. PALM-LEAF MANUSCRIPT (Grantha / Tala-patra)
   Recognisable feature: long narrow palm-leaf folios, tied with woven cord through holes, abstract incised script.
   ────────────────────────────────────────────────────────────────────────── */
export function PalmLeafManuscriptSvg({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Main illuminated Palm-leaf folio (single sheet, no white backer) */}
      <rect
        x="4"
        y="4"
        width="512"
        height="92"
        rx="4"
        fill="var(--color-surface)"
        stroke="var(--color-border)"
        strokeWidth="1.5"
      />

      {/* Border framing on the leaf */}
      <rect
        x="12"
        y="11"
        width="496"
        height="78"
        rx="2"
        stroke="var(--color-gold)"
        strokeWidth="1"
        strokeOpacity="0.5"
      />

      {/* Two traditional circular binding cord holes (Vedha) */}
      <circle cx="115" cy="50" r="7" stroke="var(--color-gold)" strokeWidth="1.5" fill="var(--color-ivory)" />
      <circle cx="115" cy="50" r="3" fill="var(--color-ink)" opacity="0.6" />

      <circle cx="405" cy="50" r="7" stroke="var(--color-gold)" strokeWidth="1.5" fill="var(--color-ivory)" />
      <circle cx="405" cy="50" r="3" fill="var(--color-ink)" opacity="0.6" />

      {/* Binding cord staying strictly inside manuscript boundary */}
      <path
        d="M115 11 L115 43 M115 57 L115 89"
        stroke="var(--color-gold)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse cx="115" cy="50" rx="9" ry="9" stroke="var(--color-gold)" strokeWidth="1.2" strokeDasharray="2 3" opacity="0.8" />
      <path d="M109 48 C109 43 121 43 121 48 C121 53 109 53 109 48 Z" stroke="var(--color-gold)" strokeWidth="1.2" />

      {/* Abstract Sanskrit / Grantha script lines (no fake letters, clean historical rhythm) */}
      <g stroke="var(--color-ink)" strokeWidth="1.1" strokeLinecap="round" opacity="0.75">
        {/* Section 1: Left margin */}
        <line x1="32" y1="28" x2="88" y2="28" />
        <line x1="32" y1="39" x2="94" y2="39" />
        <line x1="32" y1="50" x2="82" y2="50" />
        <line x1="32" y1="61" x2="92" y2="61" />
        <line x1="32" y1="72" x2="72" y2="72" />

        {/* Section 2: Middle wide body */}
        <line x1="140" y1="28" x2="380" y2="28" />
        <line x1="140" y1="39" x2="370" y2="39" />
        <line x1="150" y1="50" x2="380" y2="50" strokeWidth="1.3" />
        <line x1="140" y1="61" x2="360" y2="61" />
        <line x1="140" y1="72" x2="375" y2="72" />

        {/* Section 3: Right margin */}
        <line x1="430" y1="28" x2="488" y2="28" />
        <line x1="430" y1="39" x2="482" y2="39" />
        <line x1="430" y1="50" x2="472" y2="50" />
        <line x1="430" y1="61" x2="488" y2="61" />
        <line x1="430" y1="72" x2="465" y2="72" />
      </g>

      {/* Ancient red/gold vermilion marginal seal / stamp */}
      <circle cx="260" cy="50" r="13" stroke="var(--color-gold)" strokeWidth="1.2" strokeDasharray="2 3" opacity="0.6" />
      <path d="M255 50 L265 50 M260 45 L260 55" stroke="var(--color-gold)" strokeWidth="1.2" />
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   8. MORTAR AND PESTLE (Khalva Yantra)
   Recognisable feature: traditional stone Ayurvedic grinder with angled pestle and fresh botanical sprig.
   ────────────────────────────────────────────────────────────────────────── */
export function MortarAndPestleSvg({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="160" cy="160" r="145" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />

      {/* Diagonal Heavy Pestle (Mushala) */}
      <g transform="rotate(-32 170 150)">
        <path
          d="M160 50 C155 45 185 45 180 50 L178 180 C178 200 162 200 162 180 Z"
          fill="var(--color-surface)"
          stroke="var(--color-ink)"
          strokeWidth="1.8"
        />
        {/* Pestle head contour */}
        <ellipse cx="170" cy="50" rx="10" ry="4" stroke="var(--color-gold)" strokeWidth="1.3" />
        <ellipse cx="170" cy="180" rx="9" ry="3" stroke="var(--color-gold)" strokeWidth="1.3" />
      </g>

      {/* Deep Stone Mortar (Khalva) */}
      <g>
        {/* Outer body curve */}
        <path
          d="M70 160 C70 240 100 270 160 270 C220 270 250 240 250 160"
          stroke="var(--color-ink)"
          strokeWidth="2"
          fill="var(--color-surface)"
        />
        {/* Pedestal foot base */}
        <path
          d="M125 270 L115 285 L205 285 L195 270"
          stroke="var(--color-ink)"
          strokeWidth="1.8"
          fill="var(--color-surface)"
        />
        <line x1="110" y1="285" x2="210" y2="285" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" />

        {/* Rim of the mortar (open ellipse) */}
        <ellipse cx="160" cy="160" rx="90" ry="24" stroke="var(--color-ink)" strokeWidth="2" fill="var(--color-ivory)" />
        <ellipse cx="160" cy="160" rx="78" ry="18" stroke="var(--color-gold)" strokeWidth="1.2" strokeDasharray="3 3" />
      </g>

      {/* Fresh herbal sprig lying beside the mortar base */}
      <g stroke="#4F6B4A" strokeWidth="1.3" fill="none">
        <path d="M70 275 C55 260 40 262 30 260" strokeLinecap="round" />
        <path d="M55 265 C45 250 50 240 60 248 Z" />
        <path d="M45 262 C35 250 40 242 48 250 Z" />
      </g>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   9. SEATED SAGE / ANCIENT PHYSICIAN UNDER TREE
   Recognisable feature: restrained, serene seated Vaidya / Rishi in contemplation under a sacred tree.
   ────────────────────────────────────────────────────────────────────────── */
export function SeatedSageSvg({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="40 36 260 286"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Halo of wisdom behind sage */}
      <circle cx="180" cy="160" r="50" stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="3 4" opacity="0.6" />

      {/* Overarching tree trunk and canopy (Pipal / Banyan) */}
      <g stroke="#4F6B4A" strokeWidth="1.4" fill="none">
        {/* Tree trunk rising on left and curving over */}
        <path d="M60 310 C65 240 75 160 120 100 C155 55 225 50 290 70" stroke="var(--color-ink)" strokeWidth="2" />
        <path d="M45 310 C50 250 65 180 95 125" stroke="var(--color-ink)" strokeWidth="1.4" />

        {/* Tree branches arching above */}
        <path d="M120 100 C150 85 180 80 220 85" />
        <path d="M170 82 C195 65 235 60 265 72" />

        {/* Characteristic heart-shaped Pipal leaves with tapering tips */}
        {[
          { cx: 135, cy: 75, rot: 15 },
          { cx: 175, cy: 62, rot: -10 },
          { cx: 215, cy: 55, rot: 25 },
          { cx: 255, cy: 65, rot: 40 },
          { cx: 285, cy: 85, rot: 60 },
          { cx: 150, cy: 95, rot: -30 },
          { cx: 195, cy: 88, rot: 5 },
        ].map((leaf, idx) => (
          <g key={idx} transform={`translate(${leaf.cx}, ${leaf.cy}) rotate(${leaf.rot})`}>
            <path
              d="M0 -15 C8 -8 10 2 0 12 C-10 2 -8 -8 0 -15 Z"
              stroke="#4F6B4A"
              strokeWidth="1.1"
            />
            <line x1="0" y1="-15" x2="0" y2="12" strokeWidth="0.7" />
          </g>
        ))}
      </g>

      {/* Earth groundline / meditation platform */}
      <line x1="70" y1="310" x2="290" y2="310" stroke="var(--color-border)" strokeWidth="1.5" />
      <line x1="100" y1="314" x2="260" y2="314" stroke="var(--color-gold)" strokeWidth="1" opacity="0.6" />

      {/* Seated Sage / Physician (Restrained, graceful line art) */}
      <g stroke="var(--color-ink)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Head / Topknot (Jata) */}
        <circle cx="180" cy="148" r="14" strokeWidth="1.5" />
        <path d="M174 135 C174 125 186 125 186 135 Z" fill="var(--color-ink)" opacity="0.4" />
        {/* Serene brow profile */}
        <path d="M178 148 Q180 152 183 151" strokeWidth="1" />

        {/* Torso & Shoulders in meditative dignity */}
        <path d="M166 162 C150 175 140 210 145 250" />
        <path d="M194 162 C210 175 220 210 215 250" />

        {/* Traditional Yajnopavita / sacred thread across chest */}
        <path d="M168 172 C180 195 195 225 205 248" stroke="var(--color-gold)" strokeWidth="1.2" />

        {/* Crossed legs in Padmasana */}
        <path d="M125 295 C145 285 215 285 235 295 C230 305 130 305 125 295 Z" fill="var(--color-surface)" />
        <path d="M145 250 C130 260 120 285 135 295" />
        <path d="M215 250 C230 260 240 285 225 295" />

        {/* Hands resting in Dhyana Mudra in the lap */}
        <path d="M165 240 C175 245 185 245 195 240" strokeWidth="1.4" />
        <circle cx="180" cy="242" r="3.5" stroke="var(--color-gold)" strokeWidth="1" fill="#B8923A" fillOpacity="0.2" />
      </g>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   CENTRALIZED IMAGE SLOTS CONFIGURATION
   Allows dropping real photos in later without touching the page layout.
   ────────────────────────────────────────────────────────────────────────── */
export const LANDING_IMAGE_SLOTS: Record<string, LandingImageSlot> = {
  hero_manuscript: {
    id: "hero_manuscript",
    title: "Palm-leaf Grantha Folio",
    alt: "Ancient Sanskrit palm-leaf manuscript folio tied with traditional binding cord",
    credit: "Original botanical and manuscript plate for IP Sakti Sahayak",
    photoPath: null, // e.g., "/landing/hero-manuscript.webp" when photo is added
    component: PalmLeafManuscriptSvg,
  },
  hero_sage: {
    id: "hero_sage",
    title: "Vaidya under the Pipal Tree",
    alt: "Line drawing of an ancient Indian physician and sage seated in contemplation under a sacred tree",
    credit: "Original line art for IP Sakti Sahayak",
    photoPath: null,
    component: SeatedSageSvg,
  },
  hero_mortar: {
    id: "hero_mortar",
    title: "Traditional Khalva Yantra",
    alt: "Classical stone Ayurvedic mortar and pestle with fresh botanical sprig",
    credit: "Original line art for IP Sakti Sahayak",
    photoPath: null,
    component: MortarAndPestleSvg,
  },
  herb_ashwagandha: {
    id: "herb_ashwagandha",
    title: "Ashwagandha",
    botanicalName: "Withania somnifera",
    alt: "Botanical plate of Ashwagandha showing papery calyx lanterns enclosing ripe berries",
    credit: "Original botanical line illustration for IP Sakti Sahayak",
    photoPath: null,
    component: AshwagandhaSvg,
  },
  herb_tulsi: {
    id: "herb_tulsi",
    title: "Tulsi (Holy Basil)",
    botanicalName: "Ocimum tenuiflorum",
    alt: "Botanical plate of Tulsi with serrated opposite leaves and flowering spike",
    credit: "Original botanical line illustration for IP Sakti Sahayak",
    photoPath: null,
    component: TulsiSvg,
  },
  herb_neem: {
    id: "herb_neem",
    title: "Neem",
    botanicalName: "Azadirachta indica",
    alt: "Botanical plate of Neem showing pinnately compound falcate leaflets and hanging drupes",
    credit: "Original botanical line illustration for IP Sakti Sahayak",
    photoPath: null,
    component: NeemSvg,
  },
  herb_turmeric: {
    id: "herb_turmeric",
    title: "Turmeric (Haridra)",
    botanicalName: "Curcuma longa",
    alt: "Botanical plate of Turmeric with broad parallel-veined leaves and segmented rhizome fingers",
    credit: "Original botanical line illustration for IP Sakti Sahayak",
    photoPath: null,
    component: TurmericSvg,
  },
  herb_brahmi: {
    id: "herb_brahmi",
    title: "Brahmi (Jalaneemi)",
    botanicalName: "Bacopa monnieri",
    alt: "Botanical plate of Brahmi showing trailing succulent stems with spoon-shaped leaves and solitary flowers",
    credit: "Original botanical line illustration for IP Sakti Sahayak",
    photoPath: null,
    component: BrahmiSvg,
  },
  herb_amla: {
    id: "herb_amla",
    title: "Amla (Amalaki)",
    botanicalName: "Phyllanthus emblica",
    alt: "Botanical plate of Amla branchlet with dense feathery leaflets and round ribbed gooseberries",
    credit: "Original botanical line illustration for IP Sakti Sahayak",
    photoPath: null,
    component: AmlaSvg,
  },
};

/* ──────────────────────────────────────────────────────────────────────────
   SLOT RENDERER
   Renders either the future photographic asset via next/image or the inline SVG.
   ────────────────────────────────────────────────────────────────────────── */
interface LandingSlotProps {
  slotId: keyof typeof LANDING_IMAGE_SLOTS | string;
  className?: string;
  priority?: boolean;
}

export function LandingSlotImage({
  slotId,
  className = "w-full h-full",
  priority = false,
}: LandingSlotProps) {
  const slot = LANDING_IMAGE_SLOTS[slotId];
  if (!slot) return null;

  if (slot.photoPath) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={slot.photoPath}
          alt={slot.alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-opacity duration-300 dark:brightness-90"
        />
      </div>
    );
  }

  const SvgComponent = slot.component;
  return <SvgComponent className={className} />;
}
