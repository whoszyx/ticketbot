import { createCanvas, loadImage } from '@napi-rs/canvas';
import { gradientBg, glassPanel, drawText } from '../CanvasManager.js';

export async function renderStaffStatistics({ username, avatarURL, claimed, closed, avgResponse }) {
  const W = 900, H = 320;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  gradientBg(ctx, W, H);
  glassPanel(ctx, 30, 30, W - 60, H - 60, 22);

  const ax = 110, ay = H / 2, ar = 60;
  try {
    const img = await loadImage(avatarURL);
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, ax - ar, ay - ar, ar * 2, ar * 2);
    ctx.restore();
  } catch {}
  ctx.strokeStyle = 'rgba(167,162,255,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ax, ay, ar, 0, Math.PI * 2);
  ctx.stroke();

  drawText(ctx, username, 210, 120, '#FFFFFF', 36, true);
  drawText(ctx, 'Staff Performance', 210, 155, '#85859B', 20);
  drawText(ctx, `Claimed: ${claimed}`, 210, 210, '#A7A2FF', 24);
  drawText(ctx, `Closed: ${closed}`, 210, 245, '#A7A2FF', 24);
  drawText(ctx, `Avg Response: ${avgResponse}`, 210, 280, '#A7A2FF', 24);

  return canvas.toBuffer('image/png');
}