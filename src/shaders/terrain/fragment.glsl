// ============================================================================
// terrain/fragment.glsl — Chapter 3 (Terrain) landscape fragment shader
//
// Maps normalised height to a four-band colour ramp:
//   deep green → mid green → brown → snowy peaks
//
// Applies directional diffuse lighting and blends with fog colour
// based on the distance fog factor computed in the vertex shader.
// ============================================================================

varying float vHeight;
varying vec3 vWorldPosition;
varying vec3 vNormal;
varying float vFog;

uniform vec3 uFogColor;

void main() {
  vec3 deepColor = vec3(0.05, 0.15, 0.05);
  vec3 midColor = vec3(0.13, 0.55, 0.13);
  vec3 highColor = vec3(0.65, 0.50, 0.20);
  vec3 peakColor = vec3(0.85, 0.85, 0.80);

  float h = vHeight * 0.5 + 0.5;
  vec3 color = deepColor;
  color = mix(color, midColor, smoothstep(0.2, 0.4, h));
  color = mix(color, highColor, smoothstep(0.5, 0.7, h));
  color = mix(color, peakColor, smoothstep(0.8, 1.0, h));

  vec3 lightDir = normalize(vec3(0.5, 1.0, 0.3));
  float diffuse = max(dot(vNormal, lightDir), 0.0) * 0.6 + 0.4;
  color *= diffuse;

  color = mix(color, uFogColor, vFog);

  gl_FragColor = vec4(color, 1.0);
}
