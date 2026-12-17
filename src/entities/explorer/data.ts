import { content } from "@/shared/content";
import { achievementIdSchema, type Explorer } from "./model";

export const explorer: Explorer = {
  ...content.ui.user,
  // The texts are in the order of the ids.
  achievements: achievementIdSchema.options.map((id, index) => {
    const { name, rule } = content.achievements[index] ?? { name: id, rule: id };
    return { id, name, requirement: rule };
  }),
};
