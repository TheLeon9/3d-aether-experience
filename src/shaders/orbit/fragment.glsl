// ============================================================================
// orbit/fragment.glsl — Chapter 4 (Orbit) central body fragment shader
//
// Warm stellar core with:
//   • Fresnel rim lighting (warm white core → deep blue rim)
//   • Noise-driven accent colour (orange/amber highlights)
//   • Intensity-scaled emissive brightness
// ============================================================================

varying vec3 vNormal;
varying vec3 vPosition;
varying float vNoise;

uniform float uTime;
uniform float uIntensity;

void main() {
  vec3 viewDir = normalize(cameraPosition - vPosition);
  float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 3.0);

  vec3 coreColor = vec3(1.0, 0.85, 0.6);
  vec3 rimColor = vec3(0.12, 0.23, 0.56);
  vec3 accentColor = vec3(0.96, 0.50, 0.08);

  vec3 color = mix(coreColor, rimColor, fresnel);
  color += accentColor * abs(vNoise) * 2.0;

  float emissive = (1.0 + fresnel * 2.0) * uIntensity;
  color *= emissive;

  gl_FragColor = vec4(color, 0.95);
}
