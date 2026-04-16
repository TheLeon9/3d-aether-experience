// ============================================================================
// morphing/fragment.glsl — Chapter 2 (Form) morph fragment shader
//
// Blends primary and secondary colours using the Fresnel term from the
// vertex shader, then applies basic diffuse lighting and a subtle
// time-based pulse for a living, breathing appearance.
// ============================================================================

varying vec3 vNormal;
varying vec3 vPosition;
varying float vFresnel;

uniform float uTime;
uniform vec3 uColorPrimary;
uniform vec3 uColorSecondary;

void main() {
  vec3 baseColor = mix(uColorPrimary, uColorSecondary, vFresnel);
  vec3 fresnelColor = vec3(1.0, 0.8, 0.9) * vFresnel * 2.0;

  vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
  float diffuse = max(dot(vNormal, lightDir), 0.0) * 0.6 + 0.4;

  vec3 color = baseColor * diffuse + fresnelColor;
  color *= 0.9 + sin(uTime * 2.0) * 0.1;

  gl_FragColor = vec4(color, 0.9);
}
