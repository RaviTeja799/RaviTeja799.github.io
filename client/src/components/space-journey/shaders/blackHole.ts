/**
 * Black Hole GLSL Shaders
 * 
 * Requirements: 3.7, 10.6
 * - Accretion disk with gravitational lensing effect
 * - Event horizon rendering
 * - Position: (36, 0, -1380), event horizon radius: 11
 */

// Event horizon - pure black sphere with subtle edge darkening
export const blackHoleVertexShader = `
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

export const blackHoleFragmentShader = `
precision highp float;

uniform float uTime;

varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vWorldPosition;

// Fresnel effect for subtle edge darkening
void main() {
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float fresnel = 1.0 - max(dot(viewDirection, vNormal), 0.0);
  
  // Pure black with very subtle edge effect
  vec3 coreColor = vec3(0.0, 0.0, 0.0);
  vec3 edgeColor = vec3(0.02, 0.0, 0.03);
  
  vec3 finalColor = mix(coreColor, edgeColor, pow(fresnel, 3.0));
  
  gl_FragColor = vec4(finalColor, 1.0);
}
`;

// Accretion disk vertex shader
export const accretionDiskVertexShader = `
varying vec2 vUv;
varying vec3 vPosition;
varying vec3 vWorldPosition;
varying float vRadius;

void main() {
  vUv = uv;
  vPosition = position;
  
  // Calculate radius from center for coloring
  vRadius = length(position.xz);
  
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const accretionDiskFragmentShader = `
precision highp float;

uniform float uTime;
uniform float uInnerRadius;
uniform float uOuterRadius;

varying vec2 vUv;
varying vec3 vPosition;
varying vec3 vWorldPosition;
varying float vRadius;

// Simplex noise for turbulence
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
  // Normalized radius (0 at inner edge, 1 at outer edge)
  float normalizedRadius = (vRadius - uInnerRadius) / (uOuterRadius - uInnerRadius);
  
  // Angular position for rotation
  float angle = atan(vPosition.z, vPosition.x);
  
  // Rotation animation - inner parts rotate faster
  float rotationSpeed = 1.0 / (normalizedRadius + 0.3);
  float rotatedAngle = angle + uTime * rotationSpeed * 0.5;
  
  // Turbulence using noise
  vec3 noiseCoord = vec3(
    cos(rotatedAngle) * normalizedRadius * 3.0,
    sin(rotatedAngle) * normalizedRadius * 3.0,
    uTime * 0.2
  );
  float turbulence = snoise(noiseCoord) * 0.5 + 0.5;
  
  // Secondary turbulence layer
  vec3 noiseCoord2 = vec3(
    cos(rotatedAngle * 2.0 + uTime * 0.3) * normalizedRadius * 5.0,
    sin(rotatedAngle * 2.0 + uTime * 0.3) * normalizedRadius * 5.0,
    uTime * 0.15
  );
  float turbulence2 = snoise(noiseCoord2) * 0.5 + 0.5;
  
  // Combine turbulence
  float combinedTurbulence = turbulence * 0.6 + turbulence2 * 0.4;
  
  // Color gradient based on radius (inner = hotter/brighter)
  // Cinematic Hyper-Realistic: Intense blue-white inner, shifting to yellow-orange outer
  vec3 innerColor = vec3(0.9, 0.95, 1.0);   // Blue-white super hot
  vec3 middleColor = vec3(1.0, 0.8, 0.4);   // Yellow-orange
  vec3 outerColor = vec3(0.6, 0.2, 0.05);   // Red-orange
  
  vec3 baseColor;
  if (normalizedRadius < 0.2) {
    baseColor = mix(innerColor, middleColor, normalizedRadius / 0.2);
  } else {
    baseColor = mix(middleColor, outerColor, (normalizedRadius - 0.2) / 0.8);
  }
  
  // Apply turbulence to color intensity
  vec3 finalColor = baseColor * (0.7 + combinedTurbulence * 0.6);
  
  // Brightness pulsation
  float pulse = sin(uTime * 2.0) * 0.1 + 0.9;
  finalColor *= pulse;
  
  // Opacity based on radius - fade at edges
  float innerFade = smoothstep(0.0, 0.1, normalizedRadius);
  float outerFade = 1.0 - smoothstep(0.85, 1.0, normalizedRadius);
  float alpha = innerFade * outerFade * (0.6 + combinedTurbulence * 0.4);
  
  // Add bright streaks
  float streak = pow(sin(rotatedAngle * 8.0 + uTime) * 0.5 + 0.5, 4.0);
  finalColor += vec3(1.0, 0.8, 0.4) * streak * 0.3 * (1.0 - normalizedRadius);
  
  gl_FragColor = vec4(finalColor, alpha);
}
`;

// Gravitational lensing ring shader (Einstein ring effect)
export const lensingRingVertexShader = `
varying vec2 vUv;
varying vec3 vPosition;

void main() {
  vUv = uv;
  vPosition = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const lensingRingFragmentShader = `
precision highp float;

uniform float uTime;
uniform float uEventHorizonRadius;

varying vec2 vUv;
varying vec3 vPosition;

void main() {
  // Distance from center
  float dist = length(vPosition.xy);
  
  // Normalized distance relative to event horizon
  float normalizedDist = dist / uEventHorizonRadius;
  
  // Lensing effect - bright ring just outside event horizon
  float ringWidth = 0.15;
  float ringPosition = 1.3; // 1.3x event horizon radius
  
  // Create ring effect
  float ring = 1.0 - smoothstep(ringWidth, 0.0, abs(normalizedDist - ringPosition));
  
  // Pulsating brightness with high contrast
  float pulse = sin(uTime * 3.0) * 0.1 + 0.9;
  
  // Color: Intense white-hot photon ring
  vec3 ringColor = vec3(1.0, 0.95, 0.9) * ring * pulse * 2.0;
  
  // Add subtle glow
  float glow = exp(-abs(normalizedDist - ringPosition) * 4.0) * 0.5;
  vec3 glowColor = vec3(1.0, 0.7, 0.4) * glow;
  
  vec3 finalColor = ringColor + glowColor;
  float alpha = (ring + glow) * 0.8;
  
  gl_FragColor = vec4(finalColor, alpha);
}
`;