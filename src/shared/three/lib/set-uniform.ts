import type { RefObject } from "react";
import type { ShaderMaterial } from "three";

/** Writes a uniform from useFrame, where going through React state would be wasteful. */
export function setUniform(
  material: RefObject<ShaderMaterial | null>,
  name: string,
  value: number,
): void {
  const uniform = material.current?.uniforms[name];
  if (uniform) uniform.value = value;
}
