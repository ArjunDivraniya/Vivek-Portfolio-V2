export const FILMSTRIP_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uVelocity;
  uniform float uWaveStrength;

  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vNormalDir;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle organic floating & subtle velocity-linked ripple
    float floatY = sin(uv.x * 18.84955 + uTime * 0.65) * uWaveStrength;
    float velRipple = sin(uv.x * 12.56637 + uProgress * 6.28318) * clamp(uVelocity * 0.06, -0.09, 0.09);
    pos.y += floatY + velRipple;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vDepth = clamp((-mvPosition.z - 2.0) / 8.0, 0.0, 1.0);
    vNormalDir = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const FILMSTRIP_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uScrollOffset;
  uniform float uOpacity;
  uniform float uHover;
  uniform float uTime;

  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vNormalDir;

  void main() {
    // Scroll along the repeating 35mm filmstrip atlas
    vec2 uv = vec2(fract(vUv.x + uScrollOffset), vUv.y);
    vec4 tex = texture2D(uAtlas, uv);

    // Subtle film gloss lighting & depth fog
    float rim = pow(1.0 - abs(vNormalDir.z), 2.2);
    vec3 orangeRim = vec3(1.0, 0.396, 0.0) * rim * 0.42;

    // Slow specular studio light sweeping gently along the glossy film edge
    float edgeHighlight = exp(-pow((fract(vUv.x * 2.0 - uTime * 0.045) - 0.5) * 9.0, 2.0)) * rim * 0.35;
    orangeRim += vec3(1.0, 0.85, 0.68) * edgeHighlight;

    // Keep far back frames subtly darker for crisp portrait separation
    float depthShade = mix(1.05, 0.56, vDepth);
    vec3 color = tex.rgb * depthShade + orangeRim;
    color *= (1.0 + uHover * 0.14);

    // Soft orange edge line along very outer sprocket border
    float border = smoothstep(0.0, 0.025, vUv.y) * smoothstep(1.0, 0.975, vUv.y);
    color = mix(vec3(1.0, 0.42, 0.05) * 0.35, color, border);

    gl_FragColor = vec4(color, tex.a * uOpacity);
  }
`;
