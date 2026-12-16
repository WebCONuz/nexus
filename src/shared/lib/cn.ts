import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          type: [
            "display-xl",
            "display-l",
            "h1",
            "h2",
            "h3",
            "h4",
            "card-title",
            "body-l",
            "body-m",
            "body-s",
            "label-m",
            "label-s",
            "overline",
            "data-l",
            "data-m",
            "data-s",
            "button",
          ],
        },
      ],
      duration: [{ duration: ["fast", "base", "slow"] }],
      shadow: [
        { shadow: ["1", "2", "overlay", "glass", "glow-signal", "glow-indigo", "glow-light"] },
      ],
    },
  },
});

/** Join class names and let later Tailwind utilities win over earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return merge(clsx(inputs));
}
