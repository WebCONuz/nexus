import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import type { Icon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { Spinner } from "./spinner";

export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-3 rounded-full type-button",
    "whitespace-nowrap transition-[background-color,box-shadow,opacity] duration-fast ease-standard",
    "disabled:pointer-events-none disabled:opacity-38 aria-disabled:pointer-events-none aria-disabled:opacity-38",
  ],
  {
    variants: {
      variant: {
        light:
          "bg-ink text-ink-inverse shadow-glow-light hover:shadow-glow-signal hover:brightness-110 active:brightness-90",
        glass:
          "border border-line-strong bg-ink/5 text-ink backdrop-blur-[20px] hover:bg-ink/10 hover:shadow-glow-signal active:bg-ink/14",
        indigo:
          "bg-indigo text-ink hover:shadow-glow-indigo hover:brightness-110 active:brightness-90",
      },
      size: {
        md: "h-13 px-6.5",
        sm: "h-10 px-5",
      },
      fullWidth: { true: "w-full" },
    },
    defaultVariants: { variant: "light", size: "md" },
  },
);

interface ButtonLook extends VariantProps<typeof buttonVariants> {
  icon?: Icon;
  children: ReactNode;
}

export interface ButtonProps extends ComponentProps<"button">, ButtonLook {
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant,
  size,
  fullWidth,
  icon: IconComponent,
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      // Stays focusable while loading, so keyboard users don't lose their place.
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      className={cn(
        buttonVariants({ variant, size, fullWidth }),
        loading && "aria-disabled:opacity-100",
        className,
      )}
      {...props}
      onClick={loading ? (event) => event.preventDefault() : props.onClick}
    >
      {loading && <Spinner />}
      {children}
      {IconComponent && <IconComponent />}
    </button>
  );
}

export interface ButtonLinkProps extends ComponentProps<typeof Link>, ButtonLook {
  children: ReactNode;
}

/** Navigation that looks like a button. */
export function ButtonLink({
  variant,
  size,
  fullWidth,
  icon: IconComponent,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={cn(buttonVariants({ variant, size, fullWidth }), className)} {...props}>
      {children}
      {IconComponent && <IconComponent />}
    </Link>
  );
}
