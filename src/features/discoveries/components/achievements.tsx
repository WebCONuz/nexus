import type { Achievement } from "@/entities/explorer";
import {
  AnomalyIcon,
  ArtifactIcon,
  CodexIcon,
  GridIcon,
  OrbitIcon,
  SignalIcon,
  StarIcon,
  type Icon,
} from "@/shared/icons";
import { AchievementBadge } from "@/shared/ui";

const icons: Record<string, Icon> = {
  "first-contact": OrbitIcon,
  "star-walker": StarIcon,
  "artifact-hunter": ArtifactIcon,
  "signal-reader": SignalIcon,
  "deep-explorer": AnomalyIcon,
  archivist: CodexIcon,
  cartographer: GridIcon,
};

export function AchievementGrid({ achievements }: { achievements: readonly Achievement[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {achievements.map(({ id, name, requirement, unlocked, progress }) => (
        <li key={id}>
          <AchievementBadge
            name={name}
            requirement={requirement}
            icon={icons[id] ?? StarIcon}
            unlocked={unlocked}
            progress={progress}
            className="h-full"
          />
        </li>
      ))}
    </ul>
  );
}
