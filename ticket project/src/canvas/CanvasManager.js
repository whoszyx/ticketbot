import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Optionally register a custom font if present
const __dirname = path.dirname(fileURLToPath(import.meta.url));
try {
  GlobalFonts.registerFromPath(path.join(__dirname, 'fonts/Inter-Bold.ttf'), 'InterBold');
  GlobalFonts.registerFromPath(path.join(__dirname, 'fonts/Inter-Regular.ttf'), 'Inter');
} catch { /* custom fonts optional */ }

export const FONT = (size, bold = false) =>
  `${bold ? 'bold ' : ''}${size}px Inter, "Segoe UI", Arial, sans-serif`;

export function makeCanvas(w, h) {
  return createCanvas(w, h);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function gradientBg(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#080808');
  g.addColorStop(0.6, '#0f0d1f');
  g.addColorStop(1, '#080810');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Atmospheric violet glow
  const glow = ctx.createRadialGradient(w * 0.8, h * 0.3, 20, w * 0.8, h * 0.3, w * 0.6);
  glow.addColorStop(0, 'rgba(119,112,217,0.18)');
  glow.addColorStop(1, 'rgba(119,112,217,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

export function glassPanel(ctx, x, y, w, h, r = 18) {
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(41,40,62,0.85)');
  g.addColorStop(1, 'rgba(20,18,32,0.85)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(167,162,255,0.18)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

export function coin(ctx, cx, cy, r, alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#f3f3f8');
  g.addColorStop(0.5, '#c9c9d6');
  g.addColorStop(1, '#8b8b9c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawText(ctx, text, x, y, color, size, bold = false, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = FONT(size, bold);
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}