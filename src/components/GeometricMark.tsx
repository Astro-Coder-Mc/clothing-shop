import { useState } from 'react';

export function GeometricMark({
  className = 'w-7 h-7',
  strokeColor = 'currentColor',
}: {
  className?: string;
  strokeColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Traditional Uzbek 8-point Girih / Rub-el-Hizb geometric lattice */}
      <rect
        x="8"
        y="8"
        width="24"
        height="24"
        stroke={strokeColor}
        strokeWidth="1.5"
      />
      <rect
        x="8"
        y="8"
        width="24"
        height="24"
        transform="rotate(45 20 20)"
        stroke={strokeColor}
        strokeWidth="1.5"
      />
      <path
        d="M20 12L25 20L20 28L15 20L20 12Z"
        stroke={strokeColor}
        strokeWidth="1.4"
      />
      <circle cx="20" cy="20" r="2" fill={strokeColor} />
    </svg>
  );
}

export function IkatDivider() {
  return (
    <div className="flex items-center gap-4 my-2" aria-hidden="true">
      <span className="h-px flex-1 bg-[#151515]/15" />
      <svg width="28" height="12" viewBox="0 0 28 12" fill="none">
        <path
          d="M14 1L20 6L14 11L8 6L14 1Z"
          stroke="#641F2C"
          strokeWidth="1.2"
        />
        <path d="M2 6H6M22 6H26" stroke="#151515" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
      <span className="h-px flex-1 bg-[#151515]/15" />
    </div>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E9E2D5] text-[#252525] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <GeometricMark className="w-10 h-10 mb-2 opacity-60" strokeColor="#641F2C" />
        <span className="text-xs tracking-widest uppercase opacity-70">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={style}
    />
  );
}
