// ============================================================================
// convergence/fragment.glsl — Chapter 4 (Convergence) orb fragment shader
//
// Creates a luminous core effect using:
//   • Fresnel rim lighting (white core → blue rim)
//   • Noise-driven accent colour injection (gold highlights)
//   • Intensity-scaled emissive brightness
//   • Final flash at max scroll (uIntensity > 0.8)
// ============================================================================

varying vec3 vNormal;
varying vec3 vPosition;
varying float vNoise;

uniform float uTime;
uniform float uIntensity;

void main() {
  vec3 viewDir = normalize(cameraPosition - vPosition);
  float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 3.0);

  vec3 coreColor = vec3(0.9, 0.95, 1.0);
  vec3 rimColor = vec3(0.23, 0.51, 0.96);
  vec3 accentColor = vec3(0.96, 0.62, 0.04);

  vec3 color = mix(coreColor, rimColor, fresnel);
  color += accentColor * abs(vNoise) * 2.0;

  float emissive = (1.0 + fresnel * 3.0) * uIntensity;
  color *= emissive;

  float flash = smoothstep(0.8, 1.0, uIntensity);
  color += vec3(flash * 2.0);

  gl_FragColor = vec4(color, 0.95);
}
