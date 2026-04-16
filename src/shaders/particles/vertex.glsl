// ============================================================================
// particles/vertex.glsl — Chapter 1 (Void) particle vertex shader
//
// Positions 50 000 points in a spherical cloud with:
//   • Y-axis rotation driven by uTime + per-particle phase
//   • Breathing scale animation (sine wave)
//   • Mouse repulsion field (pushes nearby particles away)
//   • Contraction uniform to collapse the cloud on scroll
//
// Outputs vColor (indigo → cyan gradient) and vAlpha to the fragment shader.
// ============================================================================

attribute vec3 aOffset;
attribute float aScale;
attribute float aPhase;

uniform float uTime;
uniform float uScrollProgress;
uniform float uChapterProgress;
uniform vec2 uMouse;
uniform float uContraction;

varying float vAlpha;
varying float vDistance;
varying vec3 vColor;

void main() {
  vec3 pos = aOffset;

  float contraction = uContraction;
  pos *= mix(1.0, 0.2, contraction);

  float angle = uTime * 0.3 + aPhase;
  float cosA = cos(angle);
  float sinA = sin(angle);
  mat3 rotation = mat3(
    cosA, 0.0, sinA,
    0.0, 1.0, 0.0,
    -sinA, 0.0, cosA
  );
  pos = rotation * pos;

  float breathe = sin(uTime * 0.5 + aPhase * 6.28) * 0.15;
  pos *= 1.0 + breathe;

  vec3 mouseWorld = vec3(uMouse.x * 5.0, uMouse.y * 5.0, 0.0);
  vec3 diff = pos - mouseWorld;
  float dist = length(diff);
  float repulsion = smoothstep(4.0, 0.0, dist) * 2.0;
  pos += normalize(diff + 0.001) * repulsion;

  float scale = aScale * mix(1.0, 0.5, contraction);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = scale * (200.0 / -mvPosition.z);

  vAlpha = mix(0.6, 1.0, sin(aPhase * 6.28 + uTime) * 0.5 + 0.5);
  vAlpha *= smoothstep(50.0, 5.0, -mvPosition.z);
  vDistance = length(pos);

  float colorMix = smoothstep(0.0, 8.0, vDistance);
  vColor = mix(vec3(0.31, 0.27, 0.90), vec3(0.02, 0.71, 0.83), colorMix);
  vColor = mix(vColor, vec3(0.49, 0.23, 0.93), smoothstep(3.0, 5.0, vDistance) * smoothstep(7.0, 5.0, vDistance));
}
