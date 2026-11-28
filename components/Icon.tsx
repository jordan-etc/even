import type { ReactNode } from "react";

const paths = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v4.5l3 2" />,
  drop: <path d="M12 3c3.6 4.4 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2.4-6.6 6-11z" />,
  feather: <path d="M20 4C11 4 6 9.5 6 18m0 0l-2 2m2-2c7 0 12-4 14-14M9.5 14H15m-2.5-4H18" />,
  leaf: <path d="M5 19c0-8.5 5.5-14 15-15-.5 9.5-6.5 15-15 15zm0 0l8-8" />,
  refresh: <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" />,
  search: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm9 2l-4-4" />,
  shield: <path d="M12 3l8 3v6c0 4.6-3.4 8.4-8 9-4.6-.6-8-4.4-8-9V6l8-3zm-3.5 9l2.5 2.5 4.5-5" />,
  tag: <path d="M3 12V3h9l9 9-9 9-9-9zm5-4.5h.01" />,
  truck: <path d="M2 6h12v10H2zm12 4h4l4 4v2h-8zM6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm12 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

/** Decorative line icon. Always pair it with visible text. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}
