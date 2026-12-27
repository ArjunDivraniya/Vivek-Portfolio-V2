import * as THREE from "three";
import { PROJECTS } from "@/data/projects";

export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/v_b_vlog/";
const CUSTOM_SCREENSHOT_PATH = "/images/instagram/v_b_vlog-profile.webp";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a high-resolution Three.js CanvasTexture for the iPhone 17 Pro front screen.
 * 1) Automatically uses /images/instagram/v_b_vlog-profile.webp if supplied later.
 * 2) Otherwise renders a crisp dark Instagram profile UI using ONLY verified data
 *    (v_b_vlog handle, real avatar, real bio, and all 9 genuine vertical reel thumbnails;
 *     zero fabricated follower/following/post counts).
 */
export async function createInstagramScreenTexture(): Promise<THREE.Texture> {
  const custom = await loadImage(CUSTOM_SCREENSHOT_PATH);
  if (custom) {
    const tex = new THREE.Texture(custom);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  const W = 720;
  const H = 1560;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Dark Instagram background
  ctx.fillStyle = "#080808";
  ctx.fillRect(0, 0, W, H);

  // Subtle iOS status bar
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 28px -apple-system, BlinkMacSystemFont, Inter, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("9:41", 56, 62);

  // Battery & signal pills
  ctx.fillRect(W - 108, 49, 44, 24);
  ctx.fillStyle = "#080808";
  ctx.fillRect(W - 105, 52, 38, 18);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(W - 103, 54, 30, 14);
  ctx.fillRect(W - 61, 56, 4, 10);

  // Header username bar
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 38px -apple-system, BlinkMacSystemFont, Inter, sans-serif";
  ctx.fillText("v_b_vlog", 42, 152);

  // Back/menu icon hints
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(W - 84, 140 + i * 12);
    ctx.lineTo(W - 44, 140 + i * 12);
    ctx.stroke();
  }

  // Avatar ring (Instagram gradient)
  const avX = 118;
  const avY = 278;
  const ringR = 76;
  const grad = ctx.createLinearGradient(avX - ringR, avY + ringR, avX + ringR, avY - ringR);
  grad.addColorStop(0, "#F9CE34");
  grad.addColorStop(0.45, "#EE2A7B");
  grad.addColorStop(1, "#6228D7");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(avX, avY, ringR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#080808";
  ctx.beginPath();
  ctx.arc(avX, avY, ringR - 6, 0, Math.PI * 2);
  ctx.fill();

  const avatarImg = await loadImage("/images/profile/vivek-ig-avatar.jpg");
  if (avatarImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(avX, avY, ringR - 11, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(avatarImg, avX - (ringR - 11), avY - (ringR - 11), (ringR - 11) * 2, (ringR - 11) * 2);
    ctx.restore();
  } else {
    ctx.fillStyle = "#FF6500";
    ctx.beginPath();
    ctx.arc(avX, avY, ringR - 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#080808";
    ctx.font = "700 44px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("VB", avX, avY + 2);
    ctx.textAlign = "left";
  }

  // Neutral verified placeholder labels (zero fabricated counts)
  const statLabels = [
    { label: "Posts", x: 300 },
    { label: "Followers", x: 455 },
    { label: "Following", x: 612 },
  ];
  ctx.textAlign = "center";
  statLabels.forEach((s) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 32px Inter, sans-serif";
    ctx.fillText("—", s.x, 266);
    ctx.fillStyle = "#A0A0A0";
    ctx.font = "400 22px Inter, sans-serif";
    ctx.fillText(s.label, s.x, 304);
  });
  ctx.textAlign = "left";

  // Display name & verified bio
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 28px Inter, sans-serif";
  ctx.fillText("Vivek Bhatt", 42, 404);

  ctx.fillStyle = "#B5B5B5";
  ctx.font = "400 23px Inter, sans-serif";
  ctx.fillText("Video Editor • Videographer • Photographer", 42, 444);
  ctx.fillText("Turning moments into visual stories", 42, 480);
  ctx.fillStyle = "#FF8500";
  ctx.fillText("India  •  Tap screen to visit @v_b_vlog", 42, 518);

  // Follow & Message buttons
  drawRoundedRect(ctx, 42, 558, (W - 98) / 2, 60, 14);
  ctx.fillStyle = "#0095F6";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 24px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Follow", 42 + (W - 98) / 4, 589);

  drawRoundedRect(ctx, 42 + (W - 98) / 2 + 14, 558, (W - 98) / 2, 60, 14);
  ctx.fillStyle = "#262626";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("Message", 42 + (W - 98) / 2 + 14 + (W - 98) / 4, 589);
  ctx.textAlign = "left";

  // Tabs divider
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(0, 652, W, 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 650, W / 2, 4);

  // Real 3×3 Instagram Reel Grid using Vivek's 9 verified project thumbnails
  const cols = 3;
  const gap = 4;
  const tileW = (W - gap * (cols - 1)) / cols;
  const tileH = 290;
  const gridTop = 660;

  const thumbs = await Promise.all(
    PROJECTS.slice(0, 9).map((p) => loadImage(p.thumbnail))
  );

  thumbs.forEach((img, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = col * (tileW + gap);
    const y = gridTop + row * (tileH + gap);

    ctx.fillStyle = "#141414";
    ctx.fillRect(x, y, tileW, tileH);

    if (img) {
      // Aspect-cover crop keeping faces slightly upper
      const imgA = img.width / Math.max(img.height, 1);
      const boxA = tileW / tileH;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (imgA > boxA) {
        sw = img.height * boxA;
        sx = (img.width - sw) * 0.5;
      } else {
        sh = img.width / boxA;
        sy = (img.height - sh) * 0.18;
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, tileW, tileH);
    }

    // Reel play badge top-right
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.arc(x + tileW - 24, y + 24, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(x + tileW - 28, y + 17);
    ctx.lineTo(x + tileW - 17, y + 24);
    ctx.lineTo(x + tileW - 28, y + 31);
    ctx.closePath();
    ctx.fill();
  });

  // Home indicator bar
  drawRoundedRect(ctx, W / 2 - 120, H - 28, 240, 8, 4);
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
