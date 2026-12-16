export const worldVertexShader = /* glsl */ `
  varying vec3 vPosition;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  void main() {
    vPosition = position;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

/** Terrain or cloud bands from layered noise, lit by the star. */
export const worldFragmentShader = /* glsl */ `
  uniform vec3 uDark;
  uniform vec3 uMid;
  uniform vec3 uLight;
  uniform vec3 uStar;
  uniform float uBanded;
  uniform float uSeed;
  varying vec3 vPosition;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 p) {
    vec3 cell = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(cell), hash(cell + vec3(1, 0, 0)), f.x),
          mix(hash(cell + vec3(0, 1, 0)), hash(cell + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(cell + vec3(0, 0, 1)), hash(cell + vec3(1, 0, 1)), f.x),
          mix(hash(cell + vec3(0, 1, 1)), hash(cell + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  float layered(vec3 p) {
    float sum = 0.0;
    float weight = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += noise(p) * weight;
      p = p * 2.03 + 11.7;
      weight *= 0.5;
    }
    return sum;
  }

  void main() {
    vec3 p = vPosition + uSeed;
    float warp = layered(p * 2.5);
    float terrain = layered(p * 3.2 + warp * 1.4);
    float bands = layered(vec3(p.x * 0.7, p.y * 7.0 + warp * 1.3, p.z * 0.7));
    float height = smoothstep(0.25, 0.72, mix(terrain, bands, uBanded));
    vec3 colour = mix(uDark, uMid, smoothstep(0.0, 0.6, height));
    colour = mix(colour, uLight, smoothstep(0.6, 1.0, height));

    vec3 normal = normalize(vWorldNormal);
    vec3 toStar = normalize(uStar - vWorldPosition);
    vec3 toCamera = normalize(cameraPosition - vWorldPosition);
    float lit = smoothstep(-0.12, 0.85, dot(normal, toStar));
    float rim = pow(1.0 - clamp(dot(normal, toCamera), 0.0, 1.0), 3.0);
    colour = colour * (0.015 + lit * 0.95) + uLight * rim * lit * 0.6;
    gl_FragColor = vec4(colour, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Radial glow around a star. */
export const glowFragmentShader = /* glsl */ `
  uniform vec3 uColour;
  varying vec3 vPosition;
  void main() {
    float reach = 1.0 - clamp(length(vPosition.xy) * 2.0, 0.0, 1.0);
    gl_FragColor = vec4(uColour, pow(reach, 3.2) * 0.9);
    #include <colorspace_fragment>
  }
`;
