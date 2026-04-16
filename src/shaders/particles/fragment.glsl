// ============================================================================
// particles/fragment.glsl — Chapter 1 (Void) particle fragment shader
//
// Renders each point as a soft circle with an exponential glow halo.
// Uses vColor from the vertex shader and modulates alpha by vAlpha.
// ============================================================================

varying float vAlpha;
varying float vDistance;
varying vec3 vColor;

void main() {
  float d = length(gl_PointCoord - vec2(0.5));
  float alpha = smoothstep(0.5, 0.1, d);
  alpha *= vAlpha;

  float glow = exp(-d * 4.0) * 0.5;
  vec3 color = vColor + glow * vec3(0.2, 0.1, 0.3);

  gl_FragColor = vec4(color, alpha);
}
