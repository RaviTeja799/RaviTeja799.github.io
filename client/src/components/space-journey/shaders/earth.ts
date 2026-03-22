/**
 * Earth GLSL Shaders
 * 
 * Requirements: 3.2, 10.1
 * - Procedural continents, oceans, atmosphere glow, cloud layers
 * - Position: (30, 0, 0), radius: 22
 */

export const earthVertexShader = `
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

export const earthFragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uSunDirection;

varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vWorldPosition;

// Simplex noise functions for procedural generation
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

// Fractal Brownian Motion for more detailed noise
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

// Generate procedural continent mask
float continentMask(vec3 pos) {
  // Use multiple noise layers for realistic continents
  float n1 = fbm(pos * 0.8, 5);
  float n2 = fbm(pos * 1.6 + vec3(100.0), 4);
  float n3 = fbm(pos * 3.2 + vec3(200.0), 3);
  
  // Combine noise layers with different weights
  float mask = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;
  
  // Add some threshold to define land vs ocean
  return mask;
}

// Generate cloud layer
float cloudLayer(vec3 pos, float time) {
  vec3 cloudPos = pos + vec3(time * 0.02, 0.0, time * 0.01);
  float clouds = fbm(cloudPos * 2.0, 4);
  clouds = smoothstep(0.0, 0.5, clouds);
  return clouds;
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  
  // Calculate lighting
  float NdotL = max(dot(normal, uSunDirection), 0.0);
  float diffuse = NdotL * 0.8 + 0.2; // Ambient + diffuse
  
  // Get position for procedural generation (use normalized position)
  vec3 pos = normalize(vPosition);
  
  // Generate continent mask
  float landMask = continentMask(pos);
  float isLand = smoothstep(-0.05, 0.05, landMask);
  
  // Ocean colors
  vec3 deepOcean = vec3(0.02, 0.08, 0.25);
  vec3 shallowOcean = vec3(0.05, 0.25, 0.45);
  vec3 oceanColor = mix(deepOcean, shallowOcean, smoothstep(-0.3, 0.1, landMask));
  
  // Land colors
  vec3 landLow = vec3(0.15, 0.35, 0.12);  // Lowlands - green
  vec3 landMid = vec3(0.25, 0.45, 0.18);  // Midlands
  vec3 landHigh = vec3(0.45, 0.40, 0.28); // Highlands - brown/tan
  vec3 landSnow = vec3(0.95, 0.95, 1.0);  // Snow caps
  
  // Mix land colors based on elevation
  float elevation = fbm(pos * 4.0, 3) * 0.5 + 0.5;
  vec3 landColor = mix(landLow, landMid, smoothstep(0.3, 0.5, elevation));
  landColor = mix(landColor, landHigh, smoothstep(0.6, 0.75, elevation));
  
  // Add snow at poles (based on y position)
  float poleMask = smoothstep(0.75, 0.9, abs(pos.y));
  landColor = mix(landColor, landSnow, poleMask);
  
  // Combine ocean and land
  vec3 surfaceColor = mix(oceanColor, landColor, isLand);
  
  // Apply lighting
  surfaceColor *= diffuse;
  
  // Add specular highlight for ocean
  vec3 halfDir = normalize(uSunDirection + viewDir);
  float spec = pow(max(dot(normal, halfDir), 0.0), 64.0);
  vec3 specular = vec3(0.8, 0.9, 1.0) * spec * (1.0 - isLand) * 0.5;
  
  // Cloud layer
  float clouds = cloudLayer(pos, uTime);
  vec3 cloudColor = vec3(1.0, 1.0, 1.0);
  vec3 cloudShadow = vec3(0.6, 0.65, 0.7);
  
  // Cloud lighting
  float cloudDiffuse = NdotL * 0.6 + 0.4;
  vec3 cloudFinal = mix(cloudShadow, cloudColor, cloudDiffuse);
  
  // Blend clouds with surface
  vec3 finalColor = mix(surfaceColor, cloudFinal, clouds * 0.7);
  finalColor += specular;
  
  // Atmosphere glow (Fresnel effect)
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
  vec3 atmosphereColor = vec3(0.3, 0.6, 1.0);
  finalColor += atmosphereColor * fresnel * 0.4;
  
  // Night side city lights (subtle)
  float nightMask = smoothstep(0.3, -0.2, NdotL);
  float cityNoise = fbm(pos * 20.0, 2);
  float cityLights = smoothstep(0.3, 0.5, cityNoise) * isLand;
  vec3 cityColor = vec3(1.0, 0.9, 0.6);
  finalColor += cityColor * cityLights * nightMask * 0.3;
  
  gl_FragColor = vec4(finalColor, 1.0);
}
`;

export const earthAtmosphereVertexShader = `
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

export const earthAtmosphereFragmentShader = `
precision highp float;

uniform vec3 uSunDirection;

varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vWorldPosition;

void main() {
  // Flip normal because this geometry is rendered BackSide
  vec3 normal = -normalize(vNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  
  // Calculate lighting dots
  float NdotL = dot(normal, uSunDirection);
  float NdotV = dot(normal, viewDir);
  
  // Fresnel effect for atmosphere edge glow
  float fresnel = pow(1.0 - max(NdotV, 0.0), 3.0);
  
  // Scattering colors
  vec3 dayColor = vec3(0.2, 0.5, 1.0); // Bright blue
  vec3 sunsetColor = vec3(1.0, 0.4, 0.1); // Orange/Red at terminator
  vec3 nightColor = vec3(0.0, 0.0, 0.05); // Dark night
  
  // Mix colors based on sun angle (terminator)
  float terminatorFactor = smoothstep(-0.2, 0.2, NdotL);
  vec3 atmosphereColor = mix(sunsetColor, dayColor, smoothstep(0.0, 0.5, NdotL));
  atmosphereColor = mix(nightColor, atmosphereColor, terminatorFactor);
  
  // Sun-side brightness boost
  float brightness = max(NdotL, 0.0) * 1.5;
  
  // Final atmosphere color
  vec3 finalColor = atmosphereColor * fresnel * (brightness + 0.2);
  
  // Alpha based on fresnel for soft edges, fading out on night side
  float alpha = fresnel * mix(0.1, 0.9, terminatorFactor);
  
  gl_FragColor = vec4(finalColor, alpha);
}
`;

export const earthCloudVertexShader = `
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

export const earthCloudFragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uSunDirection;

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

float fbm(vec3 p, int octaves) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  
  for (int i = 0; i < 5; i++) {
    if (i >= octaves) break;
    value += amplitude * snoise(p * frequency);
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  
  return value;
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  
  // Animate cloud position
  vec3 cloudPos = normalize(vPosition);
  vec3 animPos = cloudPos + vec3(uTime * 0.01, 0.0, uTime * 0.005);
  
  // Generate cloud pattern
  float clouds = fbm(animPos * 3.0, 4);
  clouds = smoothstep(0.0, 0.45, clouds);
  
  // Cloud colors
  vec3 cloudLit = vec3(1.0, 1.0, 1.0);
  vec3 cloudShadow = vec3(0.5, 0.55, 0.6);
  
  // Lighting
  float NdotL = max(dot(normal, uSunDirection), 0.0);
  float cloudLight = NdotL * 0.7 + 0.3;
  
  vec3 cloudColor = mix(cloudShadow, cloudLit, cloudLight);
  
  // Fresnel for soft edges
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.0);
  
  // Final color with alpha
  float alpha = clouds * 0.85 * (1.0 - fresnel * 0.5);
  
  gl_FragColor = vec4(cloudColor, alpha);
}
`;