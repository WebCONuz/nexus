import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

const glassPanelVariants = cva("glass relative", {
  variants: {
    radius: { lg: "rounded-lg", xl: "rounded-xl", "2xl": "rounded-2xl", full: "rounded-full" },
    strength: { default: "", strong: "glass-strong" },
  },
  defaultVariants: { radius: "xl", strength: "default" },
});

export interface GlassPanelProps
  extends ComponentProps<"div">, VariantProps<typeof glassPanelVariants> {}

export function GlassPanel({ radius, strength, className, ...props }: GlassPanelProps) {
  return <div className={cn(glassPanelVariants({ radius, strength }), className)} {...props} />;
}
