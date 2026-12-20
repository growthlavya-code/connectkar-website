import React from "react";

interface BrandMarkProps {
  brandName?: string;
  logoUrl?: string;
  inverted?: boolean;
}

export function BrandMark({ brandName = "ConnectKar", logoUrl, inverted = false }: BrandMarkProps) {
  if (logoUrl && logoUrl.trim()) {
    return (
      <span className="inline-flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`${brandName} logo`}
          className="h-8 w-auto object-contain"
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="8"
          fill={inverted ? "#ADFF1C" : "#090B0E"}
        />
        <path
          d="M17.5 8.5C12.8 8.5 9 11.9 9 16C9 20.1 12.8 23.5 17.5 23.5"
          stroke={inverted ? "#090B0E" : "#FFFFFF"}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M17.5 16L23.5 10M17.5 16L23.5 22"
          stroke={inverted ? "#090B0E" : "#ADFF1C"}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="17.5" cy="16" r="2.2" fill={inverted ? "#090B0E" : "#ADFF1C"} />
      </svg>
      <span
        className={`text-[1.25rem] font-bold tracking-[-0.03em] ${
          inverted ? "text-white" : "text-[#090B0E]"
        }`}
      >
        {brandName}
      </span>
    </span>
  );
}

export function SeoxSparkIcon({ className = "h-4 w-4 text-[#ADFF1C]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M10 0L12.3 7.7L20 10L12.3 12.3L10 20L7.7 12.3L0 10L7.7 7.7L10 0Z" />
    </svg>
  );
}
