// ============================================================================
// voidEnd/fragment.glsl — Chapter 6 (Void End) particle fragment shader
//
// Renders dissolving particles shifting from dim indigo to near-black.
// ============================================================================

varying float vAlpha;
varying float vDistance;

void main() {
  float d = length(gl_PointCoord - vec2(0.5));
  float alpha = smoothstep(0.5, 0.1, d);
  alpha *= vAlpha;

  float glow = exp(-d * 4.0) * 0.3;

  // Dim indigo → near black
  float colorFade = smoothstep(0.0, 12.0, vDistance);
  vec3 color = mix(vec3(0.12, 0.10, 0.30), vec3(0.02, 0.02, 0.05), colorFade);
  color += glow * vec3(0.08, 0.05, 0.15);

  gl_FragColor = vec4(color, alpha);
}
