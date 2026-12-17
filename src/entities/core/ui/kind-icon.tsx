import {
  AnomalyIcon,
  ArtifactIcon,
  GalaxyIcon,
  NebulaIcon,
  OrbitIcon,
  PlanetIcon,
  StarIcon,
  type Icon,
  type IconProps,
} from "@/shared/icons";
import type { ObjectKind } from "../model";

const icons: Record<ObjectKind, Icon> = {
  galaxy: GalaxyIcon,
  "star-system": StarIcon,
  planet: PlanetIcon,
  exoplanet: PlanetIcon,
  moon: OrbitIcon,
  nebula: NebulaIcon,
  anomaly: AnomalyIcon,
  artifact: ArtifactIcon,
};

export function KindIcon({ kind, ...props }: IconProps & { kind: ObjectKind }) {
  const Component = icons[kind];
  return <Component {...props} />;
}
