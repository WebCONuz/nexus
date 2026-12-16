import type { ComponentType, SVGProps } from "react";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Rendered width and height in px. */
  size?: number;
  /** Accessible name. Icons without one are decorative and hidden from assistive tech. */
  label?: string;
}

export type Icon = ComponentType<IconProps>;

export function createIcon(displayName: string, paths: readonly string[]): Icon {
  function IconComponent({ size = 16, label, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        focusable="false"
        {...props}
      >
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    );
  }
  IconComponent.displayName = displayName;
  return IconComponent;
}
