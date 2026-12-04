import { gradientBg, glassPanel, coin, drawText, roundRect } from '../CanvasManager.js';
import { createCanvas } from '@napi-rs/canvas';

export function renderTicketPanel({ title, description, guildName, categories }) {
  const W = 1200, H = 460;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  gradientBg(ctx, W, H);

  // Floating coins
  coin(ctx, W - 140, 90, 34, 0.9);
  coin(ctx, W - 210, 150, 22, 0.6);
  coin(ctx, W - 90, 170, 16, 0.4);

  // Panel
  glassPanel(ctx, 40, 40, W - 80, H - 80, 24);

  drawText(ctx, guildName.toUpperCase(), 80, 110, '#A7A2FF', 20, true);
  drawText(ctx, title || 'Support Tickets', 80, 175, '#FFFFFF', 52, true);

  // wrap description
  const words = (description || 'Select a category below to open a ticket.').split(' ');
  let line = '', ly = 225;
  ctx.font = '24px Inter, Arial';
  ctx.fillStyle = '#85859B';
  ctx.textAlign = 'left';
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > W - 260) {
      ctx.fillText(line, 80, ly);
      line = w + ' ';
      ly += 34;
    } else line = test;
  }
  ctx.fillText(line, 80, ly);

  // Category chips
  let cx = 80, cy = H - 120;
  for (const cat of (categories || []).slice(0, 6)) {
    const label = `${cat.emoji || '🎫'}  ${cat.name}`;
    ctx.font = '20px Inter, Arial';
    const w = ctx.measureText(label).width + 40;
    if (cx + w > W - 80) break;
    roundRect(ctx, cx, cy, w, 46, 12);
    ctx.fillStyle = 'rgba(119,112,217,0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(167,162,255,0.35)';
    ctx.stroke();
    drawText(ctx, label, cx + 20, cy + 30, '#FFFFFF', 20, false);
    cx += w + 14;
  }

  // Accent line
  roundRect(ctx, 80, H - 60, 120, 4, 2);
  ctx.fillStyle = '#A7A2FF';
  ctx.fill();

  return canvas.toBuffer('image/png');
}