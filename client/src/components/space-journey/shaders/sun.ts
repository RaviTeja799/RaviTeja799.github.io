/**
 * Sun GLSL Shaders
 * 
 * Requirements: 3.4, 10.3
 * - Animated plasma, corona glow, solar flare particles
 * - Position: (38, -4, -560), radius: 28
 */

export const sunVertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vWorldPosition;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vPosition = position;
  vUv = uv;
  
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const sunFragmentShader = `
precision highp float;

uniform float uTime;

varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vWorldPosition;

// Simplex noise functions
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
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
  
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

// Fractal Brownian Motion for plasma detail
float fbm(vec3 p, int octaves) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    value += amplitude * snoise(p * frequency);
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  
  return value;
}

// Animated plasma pattern
float plasmaPattern(vec3 pos, float time) {
  vec3 animPos = pos + vec3(time * 0.15, time * 0.1, time * 0.12);
  
  // Multiple layers of plasma at different speeds
  float plasma1 = fbm(animPos * 2.0, 4);
  float plasma2 = fbm(animPos * 4.0 + vec3(100.0), 3);
  float plasma3 = fbm(animPos * 8.0 + vec3(200.0), 2);
  
  // Combine plasma layers
  float plasma = plasma1 * 0.5 + plasma2 * 0.3 + plasma3 * 0.2;
  
  return plasma;
}

// Solar flare pattern
float flarePattern(vec3 pos, float time) {
  vec3 normalizedPos = normalize(pos);
  
  // Create rotating flare pattern
  float angle = atan(normalizedPos.z, normalizedPos.x);
  float rotation = time * 0.3;
  
  // Multiple flare arms
  float flare1 = sin(angle * 3.0 + rotation) * 0.5 + 0.5;
  float flare2 = sin(angle * 5.0 - rotation * 1.3) * 0.5 + 0.5;
  float flare3 = sin(angle * 7.0 + rotation * 0.7) * 0.5 + 0.5;
  
  // Combine flares with noise
  float flareNoise = fbm(normalizedPos * 3.0 + vec3(time * 0.2), 2);
  float flares = (flare1 * 0.4 + flare2 * 0.35 + flare3 * 0.25) + flareNoise * 0.3;
  
  return flares;
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  
  // Get position for procedural generation
  vec3 pos = normalize(vPosition);
  
  // Generate animated plasma
  float plasma = plasmaPattern(pos, uTime);
  
  // Generate solar flares
  float flares = flarePattern(pos, uTime);
  
  // Pulsation effect
  float pulse = sin(uTime * 0.5) * 0.08 + 1.0;
  
  // Base sun colors - hot core to cooler edge
  vec3 coreColor = vec3(1.0, 1.0, 1.0);       // Pure white core for high energy
  vec3 midColor = vec3(1.0, 0.8, 0.2);        // Intense bright yellow/orange
  vec3 outerColor = vec3(0.8, 0.2, 0.0);      // Deep red
  vec3 edgeColor = vec3(0.4, 0.0, 0.0);       // Dark crimson edge
  
  // Mix colors based on plasma intensity with sharper contrast
  float intensity = pow(plasma * 0.5 + 0.5, 1.5);
  vec3 surfaceColor = mix(edgeColor, outerColor, smoothstep(0.1, 0.4, intensity));
  surfaceColor = mix(surfaceColor, midColor, smoothstep(0.4, 0.7, intensity));
  surfaceColor = mix(surfaceColor, coreColor, smoothstep(0.7, 0.95, intensity));
  
  // Add flare brightness
  float flareIntensity = flares * 0.4;
  surfaceColor += vec3(1.0, 0.9, 0.5) * flareIntensity;
  
  // Apply pulsation
  surfaceColor *= pulse;
  
  // Fresnel effect for edge glow
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.0);
  vec3 fresnelColor = vec3(1.0, 0.6, 0.2);
  surfaceColor += fresnelColor * fresnel * 0.3;
  
  // Add subtle limb darkening
  float limbDarkening = 1.0 - fresnel * 0.2;
  surfaceColor *= limbDarkening;
  
  gl_FragColor = vec4(surfaceColor, 1.0);
}
`;

// Corona vertex shader (for outer glow)
export const sunCoronaVertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vWorldPosition;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vPosition = position;
  
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Corona fragment shader (outer glow effect)
export const sunCoronaFragmentShader = `
precision highp float;

uniform float uTime;

varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vWorldPosition;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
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
  
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  
  // Fresnel for corona glow (stronger at edges)
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 1.5);
  
  // Animated corona turbulence
  vec3 coronaPos = normalize(vPosition) + vec3(uTime * 0.05, uTime * 0.03, uTime * 0.04);
  float turbulence = snoise(coronaPos * 3.0) * 0.3 + 0.7;
  
  // Corona colors - fading from bright yellow to transparent orange
  vec3 innerCorona = vec3(1.0, 0.8, 0.3);
  vec3 outerCorona = vec3(0.8, 0.2, 0.0);
  
  vec3 coronaColor = mix(innerCorona, outerCorona, fresnel);
  
  // Apply turbulence and fresnel
  float coronaIntensity = pow(fresnel, 2.0) * turbulence * 2.0;
  
  // Pulsation
  float pulse = sin(uTime * 0.4) * 0.15 + 0.85;
  coronaIntensity *= pulse;
  
  // Alpha based on fresnel for soft edges
  float alpha = coronaIntensity * 0.8;
  
  gl_FragColor = vec4(coronaColor, alpha);
}
`;