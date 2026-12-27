export const GALLERY_VERTEX_SHADER = /* glsl */ `
  uniform float uVelocity;
  uniform float uCurvature;
  uniform float uVerticalCurve;
  uniform float uBarrel;
  uniform float uMouseX;
  uniform float uMouseY;
  uniform float uViewportAspect;

  varying vec2 vUv;
  varying vec2 vScreenUv;
  varying float vEdgeFactor;

  void main() {
    vUv = uv;

    // World position relative to the shared curved cinema wall
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    // Normalized screen-relative coordinates across complete gallery
    float nx = worldPos.x / max(uViewportAspect * 2.5, 1.5);
    float ny = worldPos.y / 2.6;
    float r2 = nx * nx + ny * ny;

    // Continuous cylindrical + spherical barrel curvature
    float cylZ = (nx * nx) * uCurvature * 7.8;
    float vertZ = (ny * ny) * uVerticalCurve * 4.8;

    float barrelScale = 1.0 + uBarrel * r2 * 0.3;
    worldPos.x *= barrelScale;
    worldPos.y *= (1.0 + uBarrel * nx * nx * 0.14);
    worldPos.z += (cylZ + vertZ) - abs(uVelocity) * 0.05 * r2;

    // Subtle velocity shear wave while scrolling fast
    worldPos.y += sin(nx * 1.57079) * uVelocity * 0.1;

    // Restrained pointer-responsive depth
    worldPos.x += uMouseX * 0.05 * (1.0 - min(r2, 1.0) * 0.35);
    worldPos.y += uMouseY * 0.032 * (1.0 - min(r2, 1.0) * 0.35);

    vec4 mvPosition = viewMatrix * worldPos;
    vec4 clipPos = projectionMatrix * mvPosition;
    vScreenUv = (clipPos.xy / clipPos.w) * 0.5 + 0.5;
    vEdgeFactor = clamp(sqrt(r2), 0.0, 1.3);

    gl_Position = clipPos;
  }
`;

export const GALLERY_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uImageRes;
  uniform vec2 uPlaneRes;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uChromatic;
  uniform float uReady;

  varying vec2 vUv;
  varying vec2 vScreenUv;
  varying float vEdgeFactor;

  vec2 coverUv(vec2 uv, vec2 planeRes, vec2 imgRes) {
    float pA = planeRes.x / max(planeRes.y, 0.001);
    float iA = imgRes.x / max(imgRes.y, 0.001);
    vec2 s = pA > iA ? vec2(1.0, iA / pA) : vec2(pA / iA, 1.0);
    // Keep faces and subjects visible for portrait source footage
    vec2 offset = vec2(0.0, (1.0 - s.y) * 0.08);
    return (uv - 0.5) * s + 0.5 + offset;
  }

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 uv = coverUv(vUv, uPlaneRes, uImageRes);

    // Subtle zoom on hover
    uv = (uv - 0.5) / (1.0 + uHover * 0.05) + 0.5;

    // Subtle chromatic aberration near curved outer edges only
    float edgeBoost = smoothstep(0.5, 1.18, vEdgeFactor);
    float ca = (uChromatic * edgeBoost) + clamp(abs(uVelocity) * 0.0022, 0.0, 0.007) * edgeBoost;

    vec2 dir = normalize(vScreenUv - 0.5 + vec2(0.0001));
    float r = texture2D(uTexture, clamp(uv + dir * ca, 0.001, 0.999)).r;
    float g = texture2D(uTexture, clamp(uv, 0.001, 0.999)).g;
    float b = texture2D(uTexture, clamp(uv - dir * ca, 0.001, 0.999)).b;
    vec3 color = vec3(r, g, b);

    color *= mix(1.0, 0.82, edgeBoost * 0.52);
    color *= (1.0 + uHover * 0.14);

    // Subtle studio light sweep strictly across the active hovered video tile
    float sheenCoord = (vUv.x * 0.8 + vUv.y * 0.55) - mix(-0.4, 1.5, uHover);
    float sheen = exp(-pow(sheenCoord * 5.2, 2.0)) * uHover * (1.0 - smoothstep(0.88, 1.0, uHover)) * 0.22;
    color += vec3(1.0, 0.84, 0.68) * sheen;

    // Rounded vertical reel corners inside #050505 wall
    float radius = 0.055;
    float dist = roundedBoxSDF((vUv - 0.5) * uPlaneRes, uPlaneRes * 0.5, radius * min(uPlaneRes.x, uPlaneRes.y));
    float alpha = (1.0 - smoothstep(-0.012, 0.012, dist)) * uReady;

    // Subtle orange rim glow on hovered tile
    float edge = smoothstep(-0.045, -0.005, dist) * (1.0 - smoothstep(-0.005, 0.012, dist));
    color = mix(color, vec3(1.0, 0.396, 0.0), edge * uHover * 0.72);

    gl_FragColor = vec4(color, alpha);
  }
`;
