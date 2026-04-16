// ============================================================================
// terrain/vertex.glsl — Chapter 3 (Terrain) landscape vertex shader
//
// Deforms a flat 256×256 plane into a procedural landscape using
// Fractional Brownian Motion (5 octaves of Simplex noise).
// Two FBM layers are summed for richer terrain detail.
//
// Also computes per-vertex normals from height gradients (finite
// differences) and a distance-based fog factor.
// ============================================================================

uniform float uTime;
uniform float uAmplitude;
uniform vec2 uMouse;

varying float vHeight;
varying vec3 vWorldPosition;
varying vec3 vNormal;
varying float vFog;

vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}

float fbm(vec3 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 5; i++) {
    value += amplitude * snoise(p * frequency);
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  return value;
}

void main() {
  vec3 pos = position;
  pos.x += uMouse.x * 0.5;
  pos.z += uMouse.y * 0.5;

  float height = fbm(vec3(pos.x * 0.1 + uTime * 0.05, pos.z * 0.1, uTime * 0.02)) * uAmplitude;
  height += fbm(vec3(pos.x * 0.05, pos.z * 0.05 + uTime * 0.03, 0.0)) * uAmplitude * 0.5;
  pos.y += height;

  vec4 worldPos = modelMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * viewMatrix * worldPos;

  vHeight = height / max(uAmplitude, 0.01);
  vWorldPosition = worldPos.xyz;

  float eps = 0.5;
  float hL = fbm(vec3((position.x - eps) * 0.1 + uTime * 0.05, position.z * 0.1, uTime * 0.02)) * uAmplitude;
  float hR = fbm(vec3((position.x + eps) * 0.1 + uTime * 0.05, position.z * 0.1, uTime * 0.02)) * uAmplitude;
  float hD = fbm(vec3(position.x * 0.1 + uTime * 0.05, (position.z - eps) * 0.1, uTime * 0.02)) * uAmplitude;
  float hU = fbm(vec3(position.x * 0.1 + uTime * 0.05, (position.z + eps) * 0.1, uTime * 0.02)) * uAmplitude;
  vNormal = normalize(vec3(hL - hR, 2.0 * eps, hD - hU));

  vFog = smoothstep(10.0, 40.0, length(worldPos.xyz - cameraPosition));
}
