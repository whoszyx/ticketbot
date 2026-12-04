import { createCanvas, loadImage } from '@napi-rs/canvas';
import { gradientBg, glassPanel, drawText, roundRect } from '../CanvasManager.js';

export async function renderTicketWelcome({ number, username, avatarURL, category, createdAt }) {
  const W = 1000, H = 340;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  gradientBg(ctx, W, H);
  glassPanel(ctx, 30, 30, W - 60, H - 60, 22);

  // Avatar
  const ax = 120, ay = H / 2, ar = 72;
  try {
    const img = await loadImage(avatarURL);
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, ax - ar, ay - ar, ar * 2, ar * 2);
    ctx.restore();
  } catch {
    ctx.fillStyle = '#343B83';
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(167,162,255,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ax, ay, ar, 0, Math.PI * 2);
  ctx.stroke();

  drawText(ctx, `TICKET #${number}`, 240, 110, '#A7A2FF', 22, true);
  drawText(ctx, username, 240, 170, '#FFFFFF', 42, true);
  drawText(ctx, `Category: ${category}`, 240, 220, '#85859B', 22);
  drawText(ctx, `Opened: ${createdAt}`, 240, 260, '#85859B', 22);

  roundRect(ctx, W - 260, H - 90, 200, 40, 10);
  ctx.fillStyle = 'rgba(119,112,217,0.2)';
  ctx.fill();
  drawText(ctx, 'SUPPORT TICKET', W - 160, H - 63, '#FFFFFF', 18, true, 'center');

  return canvas.toBuffer('image/png');
}