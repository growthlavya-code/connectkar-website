import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({
  items,
  dark = false,
}: {
  items: Array<{ name: string; path: string }>;
  dark?: boolean;
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol
        className={`flex flex-wrap items-center gap-1.5 font-mono text-xs ${
          dark ? "text-white/60" : "text-[#64748B]"
        }`}
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.path} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight
                  className={`h-3.5 w-3.5 ${dark ? "text-white/35" : "text-[#B4B7BE]"}`}
                />
              )}
              {isLast ? (
                <span aria-current="page" className={dark ? "text-[#ADFF1C]" : "text-[#090B0E]"}>
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.path}
                  className={dark ? "hover:text-[#ADFF1C]" : "hover:text-[#BD3F3D]"}
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
