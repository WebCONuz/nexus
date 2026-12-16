import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { Icon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";

const iconButtonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center rounded-full text-ink",
    "transition-[background-color,color,box-shadow] duration-fast ease-standard",
    "disabled:pointer-events-none disabled:opacity-38",
  ],
  {
    variants: {
      variant: {
        glass: "glass shadow-none hover:bg-ink/10",
        ghost: "hover:bg-ink/10",
      },
      size: { sm: "size-9", md: "size-11" },
      active: { true: "bg-signal/18 bg-none text-signal hover:bg-signal/24" },
    },
    defaultVariants: { variant: "glass", size: "md" },
  },
);

export interface IconButtonProps
  extends
    Omit<ComponentProps<"button">, "aria-label" | "children">,
    Omit<VariantProps<typeof iconButtonVariants>, "active"> {
  icon: Icon;
  /** Required: the button has no visible text. */
  label: string;
  /** Makes the button a toggle and exposes `aria-pressed`. */
  active?: boolean;
  iconClassName?: string;
}

export function IconButton({
  icon: IconComponent,
  label,
  active,
  variant,
  size,
  className,
  iconClassName,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={active}
      className={cn(iconButtonVariants({ variant, size, active }), className)}
      {...props}
    >
      <IconComponent className={iconClassName} />
    </button>
  );
}
