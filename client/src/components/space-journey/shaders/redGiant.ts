/**
 * Red Giant GLSL Shaders
 * 
 * Requirements: 3.6, 10.5
 * - Pulsating surface and outer atmosphere layers
 * - Position: (-42, 5, -1120), radius: 42
 */

export const redGiantVertexShader = `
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

export const redGiantFragmentShader = `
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

// Fractal Brownian Motion for surface detail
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

// Pulsating surface pattern
float pulsatingPattern(vec3 pos, float time) {
  vec3 animPos = pos + vec3(time * 0.08, time * 0.05, time * 0.06);
  
  // Multiple layers of turbulence at different speeds
  float turbulence1 = fbm(animPos * 1.5, 4);
  float turbulence2 = fbm(animPos * 3.0 + vec3(50.0), 3);
  float turbulence3 = fbm(animPos * 6.0 + vec3(100.0), 2);
  
  // Combine turbulence layers
  float turbulence = turbulence1 * 0.5 + turbulence2 * 0.3 + turbulence3 * 0.2;
  
  // Add pulsation effect
  float pulse = sin(time * 0.4) * 0.15 + 1.0;
  
  return turbulence * pulse;
}

// Convection cell pattern (granulation)
float convectionPattern(vec3 pos, float time) {
  vec3 normalizedPos = normalize(pos);
  
  // Create cell-like pattern
  float angle1 = atan(normalizedPos.z, normalizedPos.x);
  float angle2 = asin(normalizedPos.y);
  
  // Multiple convection cells
  float cell1 = sin(angle1 * 8.0 + time * 0.2) * cos(angle2 * 4.0) * 0.5 + 0.5;
  float cell2 = sin(angle1 * 12.0 - time * 0.15) * cos(angle2 * 6.0) * 0.5 + 0.5;
  float cell3 = sin(angle1 * 16.0 + time * 0.1) * cos(angle2 * 8.0) * 0.5 + 0.5;
  
  // Add noise for organic look
  float noise = fbm(normalizedPos * 4.0 + vec3(time * 0.05), 2);
  
  float cells = (cell1 * 0.4 + cell2 * 0.35 + cell3 * 0.25) + noise * 0.2;
  
  return cells;
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  
  // Get position for procedural generation
  vec3 pos = normalize(vPosition);
  
  // Generate pulsating surface
  float pulsation = pulsatingPattern(pos, uTime);
  
  // Generate convection cells (granulation)
  float convection = convectionPattern(pos, uTime);
  
  // Pulsation effect for size variation
  float pulse = sin(uTime * 0.4) * 0.08 + 1.0;
  
  // Base red giant colors - cooler outer layers to hotter core
  vec3 outerColor = vec3(0.8, 0.2, 0.1);      // Deep red
  vec3 midColor = vec3(1.0, 0.4, 0.15);       // Orange-red
  vec3 innerColor = vec3(1.0, 0.6, 0.3);      // Orange
  vec3 coreColor = vec3(1.0, 0.85, 0.6);      // Yellow-white (hotter regions)
  
  // Mix colors based on pulsation intensity
  float intensity = pulsation * 0.5 + 0.5;
  vec3 surfaceColor = mix(outerColor, midColor, smoothstep(0.3, 0.5, intensity));
  surfaceColor = mix(surfaceColor, innerColor, smoothstep(0.5, 0.7, intensity));
  surfaceColor = mix(surfaceColor, coreColor, smoothstep(0.7, 0.9, intensity));
  
  // Add convection cell brightness variation
  float convectionBrightness = convection * 0.3;
  surfaceColor += vec3(0.2, 0.1, 0.05) * convectionBrightness;
  
  // Apply pulsation
  surfaceColor *= pulse;
  
  // Fresnel effect for edge glow
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.5);
  vec3 fresnelColor = vec3(1.0, 0.3, 0.1);
  surfaceColor += fresnelColor * fresnel * 0.4;
  
  // Limb darkening
  float limbDarkening = 1.0 - fresnel * 0.25;
  surfaceColor *= limbDarkening;
  
  gl_FragColor = vec4(surfaceColor, 1.0);
}
`;

// Atmosphere vertex shader (outer glow)
export const redGiantAtmosphereVertexShader = `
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

// Atmosphere fragment shader (outer glow effect)
export const redGiantAtmosphereFragmentShader = `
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
  
  // Fresnel for atmosphere glow (stronger at edges)
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.0);
  
  // Animated atmosphere turbulence
  vec3 atmospherePos = normalize(vPosition) + vec3(uTime * 0.03, uTime * 0.02, uTime * 0.025);
  float turbulence = snoise(atmospherePos * 2.5) * 0.25 + 0.75;
  
  // Atmosphere colors - fading from bright orange to transparent red
  vec3 innerAtmosphere = vec3(1.0, 0.5, 0.2);
  vec3 outerAtmosphere = vec3(0.8, 0.2, 0.1);
  
  vec3 atmosphereColor = mix(innerAtmosphere, outerAtmosphere, fresnel);
  
  // Apply turbulence and fresnel
  float atmosphereIntensity = fresnel * turbulence;
  
  // Pulsation
  float pulse = sin(uTime * 0.35) * 0.12 + 0.88;
  atmosphereIntensity *= pulse;
  
  // Alpha based on fresnel for soft edges
  float alpha = atmosphereIntensity * 0.5;
  
  gl_FragColor = vec4(atmosphereColor, alpha);
}
`;