/* Vocabulario gráfico Y2K de la marca — SVG inline, nunca emojis en el layout */

export function Sparkle({
  className = "",
  size = 20,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
    >
      <path d="M12 0 C13 7 17 11 24 12 C17 13 13 17 12 24 C11 17 7 13 0 12 C7 11 11 7 12 0 Z" />
    </svg>
  );
}

export function Cloud({
  className = "",
  width = 96,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <svg
      viewBox="0 0 100 62"
      fill="currentColor"
      width={width}
      aria-hidden="true"
      className={className}
    >
      <circle cx="30" cy="38" r="18" />
      <circle cx="52" cy="27" r="22" />
      <circle cx="74" cy="40" r="16" />
      <rect x="14" y="38" width="74" height="18" rx="9" />
    </svg>
  );
}

export function Daisy({
  className = "",
  size = 48,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
    >
      <g fill="currentColor">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx="24"
            cy="10.5"
            rx="7"
            ry="10"
            transform={`rotate(${deg} 24 24)`}
          />
        ))}
      </g>
      <circle cx="24" cy="24" r="7.5" fill="#FFD97A" />
    </svg>
  );
}

export function HeartBubble({
  className = "",
  size = 28,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
    >
      <path
        fill="currentColor"
        d="M16 29 C8 23 2 18 2 11.5 C2 7 5.5 3.5 10 3.5 C12.5 3.5 14.8 4.7 16 6.6 C17.2 4.7 19.5 3.5 22 3.5 C26.5 3.5 30 7 30 11.5 C30 18 24 23 16 29 Z"
      />
      <ellipse
        cx="10.5"
        cy="9.5"
        rx="3.2"
        ry="2"
        fill="#fff"
        opacity="0.75"
        transform="rotate(-25 10.5 9.5)"
      />
    </svg>
  );
}

export function Moon({
  className = "",
  size = 40,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
    >
      <path
        fill="currentColor"
        d="M24 2 C14 4 7 12.5 7 21 C7 30.5 15 38 24.5 38 C30 38 35 35.5 38 31 C33.5 33 27.5 32 23 27.5 C17.5 22 17 13 21.5 6 C22.3 4.7 23.1 3.5 24 2 Z"
      />
    </svg>
  );
}

export function Swing({
  className = "",
  width = 70,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <svg
      viewBox="0 0 70 84"
      width={width}
      aria-hidden="true"
      className={className}
    >
      <line x1="10" y1="0" x2="26" y2="46" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="60" y1="0" x2="44" y2="46" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path
        fill="currentColor"
        d="M14 44 C14 62 22 78 35 78 C48 78 56 62 56 44 C56 40 52 38 35 38 C18 38 14 40 14 44 Z"
      />
      <circle cx="35" cy="56" r="4" fill="#fff" opacity="0.8" />
    </svg>
  );
}

export function RainbowDivider({ className = "" }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <div style={{ height: 6, background: "var(--pink)" }} />
      <div style={{ height: 6, background: "var(--butter)" }} />
      <div style={{ height: 6, background: "var(--sky)" }} />
    </div>
  );
}
