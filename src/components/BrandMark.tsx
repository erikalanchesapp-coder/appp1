interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-10 h-10' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#14141A" />
      <rect x="2" y="2" width="60" height="60" rx="14" stroke="#FACC15" strokeWidth="2.5" />
      {/* Pizza slice crust */}
      <path
        d="M15 21C25 14 39 14 49 21L46 27C37 21.5 27 21.5 18 27L15 21Z"
        fill="#F59E0B"
      />
      {/* Melted cheese triangle */}
      <path d="M18 26.5C27 21.5 37 21.5 46 26.5L32 52L18 26.5Z" fill="#FACC15" />
      {/* Pepperoni slices */}
      <circle cx="28" cy="31" r="3.4" fill="#DC2626" />
      <circle cx="37" cy="32" r="3" fill="#DC2626" />
      <circle cx="32" cy="41" r="3.2" fill="#DC2626" />
      {/* Check accent badge */}
      <circle cx="48" cy="48" r="9" fill="#DC2626" stroke="#14141A" strokeWidth="2" />
      <path
        d="M44.2 48.2L46.8 50.8L52 45.4"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
