import { z } from "zod";

export const achievementIdSchema = z.enum([
  "birinchi-qadam",
  "yulduz-sayyohi",
  "sayyoralar-ovchisi",
  "signal-tinglovchi",
  "gorizont-ortida",
  "ulugbek-izdoshi",
  "yulduzlararo",
  "kartograf",
]);
export type AchievementId = z.infer<typeof achievementIdSchema>;

export const achievementSchema = z.object({
  id: achievementIdSchema,
  name: z.string().min(1),
  requirement: z.string().min(1),
});
export type Achievement = z.infer<typeof achievementSchema>;

/** What every explorer starts with. Their progress is counted from the log on the device. */
export const explorerSchema = z.object({
  name: z.string().min(1),
  rank: z.string().min(1),
  achievements: z.array(achievementSchema),
});
export type Explorer = z.infer<typeof explorerSchema>;
