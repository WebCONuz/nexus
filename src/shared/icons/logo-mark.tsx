import type { SVGProps } from "react";

export function LogoMark({ size = 30, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" fill="none" aria-hidden {...props}>
      <circle cx="15" cy="15" r="5.5" fill="var(--text-primary)" />
      <path
        d="M27.79 9.306c1.258 2.825-3.449 7.665-10.512 10.81-7.064 3.145-13.81 3.404-15.068.578-1.258-2.825 3.449-7.665 10.512-10.81 7.064-3.145 13.81-3.404 15.068-.578Z"
        stroke="var(--text-primary)"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      <circle cx="27" cy="9.4" r="1.7" fill="var(--accent-signal)" />
    </svg>
  );
}
