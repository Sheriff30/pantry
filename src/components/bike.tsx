/** Whoever is bringing it. Faces the way it goes. */
export const Bike = ({ isMoving, className }: { isMoving: boolean; className?: string }) => (
  <svg viewBox="0 0 120 100" aria-hidden="true" className={className}>
    {[26, 94].map((x) => (
      <g key={x}>
        <g className={isMoving ? 'wheel' : undefined}>
          <circle cx={x} cy="78" r="18" fill="none" stroke="#2b1a0c" strokeWidth="5" />
          <path d={`M${x} 62v32M${x - 16} 78h32`} stroke="#2b1a0c" strokeWidth="2" />
        </g>
      </g>
    ))}
    <path
      d="M26 78l16-30h38l14 30M42 48l16 30h-32M80 48L58 78M42 48l-4-10h-10M80 48l-4-14h12"
      fill="none"
      stroke="#ad220a"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <g className={isMoving ? 'hop' : undefined}>
      <rect x="8" y="8" width="32" height="28" rx="4" fill="#ffc22e" stroke="#2b1a0c" strokeWidth="3" />
      <path d="M17 22h14" stroke="#2b1a0c" strokeWidth="3" />
      <path
        d="M50 44l6-22 18 14 12-2"
        fill="none"
        stroke="#2f6fb5"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M50 44l12 14-4 18"
        fill="none"
        stroke="#2b1a0c"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="62" cy="11" r="9" fill="#c98a5a" />
      <path d="M52 10a10 10 0 0 1 20 0z" fill="#ad220a" />
    </g>
  </svg>
);
