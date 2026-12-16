export const starVertexShader = /* glsl */ `
  uniform vec2 uResolution;
  uniform float uPixelRatio;
  uniform float uTime;
  attribute vec3 aOffset;
  attribute vec4 aTraits;
  varying vec2 vCorner;
  varying float vBrightness;
  varying float vWarmth;

  void main() {
    vCorner = position.xy * 2.0;
    vWarmth = aTraits.z;
    vBrightness = aTraits.y * (0.85 + 0.15 * sin(uTime * 0.8 + aTraits.w));

    // Billboard in screen space: each instance is a quad of a constant pixel size.
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(aOffset, 1.0);
    clip.xy += position.xy * aTraits.x * uPixelRatio * 2.0 / uResolution * clip.w;
    gl_Position = clip;
  }
`;

export const starFragmentShader = /* glsl */ `
  uniform vec3 uCoolColour;
  uniform vec3 uWarmColour;
  varying vec2 vCorner;
  varying float vBrightness;
  varying float vWarmth;

  void main() {
    float falloff = smoothstep(1.0, 0.1, length(vCorner));
    vec3 colour = mix(uCoolColour, uWarmColour, smoothstep(0.75, 1.0, vWarmth));
    gl_FragColor = vec4(colour, falloff * vBrightness);
    #include <colorspace_fragment>
  }
`;
