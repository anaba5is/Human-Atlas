export type BrandMarkVariant = 'section' | 'axis' | 'rib';

export function BrandMark({
  size = 22,
  variant = 'section',
  className,
}: {
  size?: number;
  variant?: BrandMarkVariant;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ color: 'var(--accent, #ac4936)', flexShrink: 0 }}
    >
      {variant === 'section' && (
        <>
          <rect x="2.5" y="4.75" width="19" height="14.5" rx="7.25" strokeWidth="1.75" />
          <rect x="7" y="8.25" width="10" height="7.5" rx="3.75" strokeWidth="1.6" />
          <path d="M12 2v6.25M12 15.75V22" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="1.55" fill="currentColor" stroke="none" />
        </>
      )}
      {variant === 'axis' && (
        <>
          <path d="M4 8.5V4h4.5M15.5 4H20v4.5M20 15.5V20h-4.5M8.5 20H4v-4.5" strokeWidth="1.75" />
          <path d="M12 3v6M12 15v6M3 12h6M15 12h6" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </>
      )}
      {variant === 'rib' && (
        <>
          <circle cx="12" cy="3.5" r="1.25" fill="currentColor" stroke="none" />
          <path d="M12 5.5v15" strokeWidth="1.75" />
          <path d="M5.5 8.5C7 6.3 9.3 5.5 12 5.5s5 .8 6.5 3" strokeWidth="1.65" />
          <path d="M4 13.5C5.8 11 8.6 10 12 10s6.2 1 8 3.5" strokeWidth="1.65" />
          <path d="M6.5 18C8 16 9.8 15 12 15s4 1 5.5 3" strokeWidth="1.65" />
        </>
      )}
    </svg>
  );
}
