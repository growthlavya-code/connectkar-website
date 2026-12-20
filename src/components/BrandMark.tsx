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
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width="30"
        height="30"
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
          rx="4"
          fill={inverted ? "#FAF9F6" : "#111214"}
        />
        <path
          d="M17.5 8.5C12.8 8.5 9 11.9 9 16C9 20.1 12.8 23.5 17.5 23.5"
          stroke={inverted ? "#111214" : "#FAF9F6"}
          strokeWidth="2.6"
          strokeLinecap="square"
        />
        <path
          d="M17.5 16L23.5 10M17.5 16L23.5 22"
          stroke="#D94326"
          strokeWidth="2.6"
          strokeLinecap="square"
        />
        <circle cx="17.5" cy="16" r="2.2" fill="#D94326" />
      </svg>
      <span
        className={`text-[1.125rem] font-semibold tracking-[-0.03em] ${
          inverted ? "text-[#FAF9F6]" : "text-[#111214]"
        }`}
      >
        {brandName}
      </span>
    </span>
  );
}
