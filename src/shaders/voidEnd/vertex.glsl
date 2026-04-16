// ============================================================================
// voidEnd/vertex.glsl — Chapter 6 (Void End) particle vertex shader
//
// Inverse of Chapter 1: particles expand outward and dissolve.
// uExpansion drives particles from a tight cluster to scattered infinity.
// ============================================================================

attribute vec3 aOffset;
attribute float aScale;
attribute float aPhase;

uniform float uTime;
uniform float uExpansion;
uniform vec2 uMouse;

varying float vAlpha;
varying float vDistance;

void main() {
  vec3 pos = aOffset;

  // Expand outward as scroll progresses
  pos *= mix(1.0, 3.0, uExpansion);

  // Slow rotation
  float angle = uTime * 0.2 + aPhase;
  float cosA = cos(angle);
  float sinA = sin(angle);
  mat3 rotation = mat3(
    cosA, 0.0, sinA,
    0.0, 1.0, 0.0,
    -sinA, 0.0, cosA
  );
  pos = rotation * pos;

  // Gentle breathing
  float breathe = sin(uTime * 0.3 + aPhase * 6.28) * 0.1;
  pos *= 1.0 + breathe;

  float scale = aScale * mix(1.0, 0.2, uExpansion);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = scale * (200.0 / -mvPosition.z);

  // Fade out as expansion grows
  vAlpha = mix(0.5, 0.0, uExpansion);
  vAlpha *= smoothstep(80.0, 5.0, -mvPosition.z);
  vDistance = length(pos);
}
