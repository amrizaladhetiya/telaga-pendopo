/**
 * Original Javanese architectural SVG ornaments crafted specifically for TELAGA Pendopo.
 * Minimal, purposeful, inspired by classical gunungan proportions and kawung geometry.
 */

interface MonogramSealProps {
  monogram: string;
  size?: 'md' | 'sm';
  className?: string;
}

export function MonogramSeal({ monogram, size = 'md', className = '' }: MonogramSealProps) {
  const dim = size === 'md' ? 76 : 54;
  return (
    <div
      className={`monogram-seal monogram-seal--${size} ${className}`.trim()}
      aria-label={`Monogram ${monogram}`}
    >
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 84 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M42 4 L52 14 L68 16 L70 32 L80 42 L70 52 L68 68 L52 70 L42 80 L32 70 L16 68 L14 52 L4 42 L14 32 L16 16 L32 14 Z"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.72"
        />
        <circle cx="42" cy="42" r="28" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.48" />
        <circle cx="42" cy="10" r="1.4" fill="currentColor" fillOpacity="0.8" />
        <circle cx="42" cy="74" r="1.4" fill="currentColor" fillOpacity="0.8" />
        <circle cx="10" cy="42" r="1.4" fill="currentColor" fillOpacity="0.8" />
        <circle cx="74" cy="42" r="1.4" fill="currentColor" fillOpacity="0.8" />
      </svg>
      <span className="monogram-seal__text">{monogram}</span>
    </div>
  );
}

interface HeritageDividerProps {
  tone?: 'gold' | 'wood' | 'light';
  align?: 'center' | 'left';
}

export function HeritageDivider({ tone = 'gold', align = 'center' }: HeritageDividerProps) {
  return (
    <div
      className={`heritage-divider heritage-divider--${tone} heritage-divider--${align}`}
      aria-hidden="true"
    >
      <svg
        width="160"
        height="16"
        viewBox="0 0 160 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line x1="0" y1="8" x2="62" y2="8" stroke="currentColor" strokeOpacity="0.42" strokeWidth="0.85" />
        <path
          d="M80 2 L87 8 L80 14 L73 8 Z"
          stroke="currentColor"
          strokeWidth="0.95"
          strokeOpacity="0.85"
        />
        <circle cx="80" cy="8" r="1.8" fill="currentColor" fillOpacity="0.85" />
        <circle cx="67" cy="8" r="1.1" fill="currentColor" fillOpacity="0.6" />
        <circle cx="93" cy="8" r="1.1" fill="currentColor" fillOpacity="0.6" />
        <line x1="98" y1="8" x2="160" y2="8" stroke="currentColor" strokeOpacity="0.42" strokeWidth="0.85" />
      </svg>
    </div>
  );
}

export function GununganCrest({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="44"
      height="54"
      viewBox="0 0 44 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M22 3 C15 15 7 24 6 38 C6 45 13 49 22 50 C31 49 38 45 38 38 C37 24 29 15 22 3 Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.72"
      />
      <path
        d="M22 10 C17.5 19 12 26 11.5 36.5 C11.5 41.5 16 44.5 22 45 C28 44.5 32.5 41.5 32.5 36.5 C32 26 26.5 19 22 10 Z"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.46"
      />
      <line x1="22" y1="14" x2="22" y2="44" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.48" />
      <path d="M16 32 Q22 27 28 32" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.6" />
      <path d="M14 38 Q22 33 30 38" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.6" />
    </svg>
  );
}
