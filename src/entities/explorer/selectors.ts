import { explorer } from "./data";

export const getUnlockedAchievements = () =>
  explorer.achievements.filter((achievement) => achievement.unlocked);

export const getRankProgress = () => (explorer.xp.current / explorer.xp.target) * 100;
