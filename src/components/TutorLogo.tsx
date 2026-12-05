export function TutorLogo({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="header-tutor-bg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#header-tutor-bg)" />
      <path d="M16 11.5L12 6.5H20L16 11.5Z" fill="#FFFFFF" />
      <rect x="4.5" y="14" width="6" height="11.5" rx="2" fill="#FFFFFF" fillOpacity="0.45" />
      <rect x="12.5" y="14" width="7" height="11.5" rx="2" fill="#FFFFFF" />
      <rect x="21.5" y="14" width="6" height="11.5" rx="2" fill="#FFFFFF" fillOpacity="0.45" />
    </svg>
  );
}
