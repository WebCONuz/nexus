"use client";

import type { AchievementId } from "@/entities/explorer";
import {
  AnomalyIcon,
  ArtifactIcon,
  CodexIcon,
  GridIcon,
  OrbitIcon,
  PlanetIcon,
  SignalIcon,
  StarIcon,
  type Icon,
} from "@/shared/icons";
import { AchievementBadge } from "@/shared/ui";
import { useAchievements } from "../hooks/use-journey";

const icons: Record<AchievementId, Icon> = {
  "birinchi-qadam": OrbitIcon,
  "yulduz-sayyohi": StarIcon,
  "sayyoralar-ovchisi": PlanetIcon,
  "signal-tinglovchi": SignalIcon,
  "gorizont-ortida": AnomalyIcon,
  "ulugbek-izdoshi": CodexIcon,
  yulduzlararo: ArtifactIcon,
  kartograf: GridIcon,
};

/** Every achievement, with what the visitor has done for it on this device. */
export function AchievementGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {useAchievements().map(({ id, name, requirement, unlocked, progress }) => (
        <li key={id}>
          <AchievementBadge
            name={name}
            requirement={requirement}
            icon={icons[id]}
            unlocked={unlocked}
            progress={progress}
            className="h-full"
          />
        </li>
      ))}
    </ul>
  );
}
