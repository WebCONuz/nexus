export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

/** Haze on the disc itself: strongest at grazing angles, only on the lit side. */
export const atmosphereRimFragmentShader = /* glsl */ `
  uniform vec3 uColour;
  uniform vec3 uLightDirection;
  uniform float uIntensity;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 view = normalize(cameraPosition - vWorldPosition);
    float fresnel = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 3.5);
    float lit = smoothstep(-0.25, 0.6, dot(normal, uLightDirection));
    gl_FragColor = vec4(uColour, fresnel * lit * uIntensity);
    #include <colorspace_fragment>
  }
`;

/** Glow outside the limb, drawn on the inner side of a larger shell. */
export const atmosphereHaloFragmentShader = /* glsl */ `
  uniform vec3 uColour;
  uniform vec3 uLightDirection;
  uniform float uIntensity;
  uniform float uLimb;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 view = normalize(cameraPosition - vWorldPosition);
    // 1 at the planet's limb, 0 at the edge of the shell.
    float depth = clamp(-dot(normal, view) / uLimb, 0.0, 1.0);
    float lit = smoothstep(-0.35, 0.7, dot(normal, uLightDirection));
    gl_FragColor = vec4(uColour, pow(depth, 3.0) * lit * uIntensity);
    #include <colorspace_fragment>
  }
`;
