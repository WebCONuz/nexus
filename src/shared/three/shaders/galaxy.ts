export const galaxyVertexShader = /* glsl */ `
  uniform float uPixelRatio;
  uniform float uPointScale;
  attribute vec3 aTraits;
  varying float vDistance;
  varying float vBrightness;

  void main() {
    vDistance = aTraits.x;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    // Points right in front of the camera would add up to a white screen.
    vBrightness = aTraits.z * smoothstep(1.0, 7.0, -viewPosition.z);
    gl_PointSize = max(1.0, aTraits.y * uPointScale * uPixelRatio / -viewPosition.z);
    gl_Position = projectionMatrix * viewPosition;
  }
`;

export const galaxyFragmentShader = /* glsl */ `
  uniform vec3 uCoreColour;
  uniform vec3 uArmColour;
  uniform vec3 uRimColour;
  uniform float uOpacity;
  varying float vDistance;
  varying float vBrightness;

  void main() {
    float falloff = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    vec3 colour = mix(uCoreColour, uArmColour, smoothstep(0.0, 0.35, vDistance));
    colour = mix(colour, uRimColour, smoothstep(0.35, 1.0, vDistance));
    float edge = 1.0 - smoothstep(0.75, 1.0, vDistance) * 0.8;
    gl_FragColor = vec4(colour, falloff * vBrightness * edge * uOpacity);
    #include <colorspace_fragment>
  }
`;
