import { createCanvas } from '@napi-rs/canvas';
import { gradientBg, glassPanel, drawText } from '../CanvasManager.js';

export function renderTranscriptCover({ number, creator, staff, reason, closedAt }) {
  const W = 1000, H = 400;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  gradientBg(ctx, W, H);
  glassPanel(ctx, 30, 30, W - 60, H - 60, 22);

  drawText(ctx, 'TRANSCRIPT', 70, 100, '#A7A2FF', 22, true);
  drawText(ctx, `Ticket #${number}`, 70, 155, '#FFFFFF', 46, true);
  const rows = [
    ['Creator', creator],
    ['Staff', staff || 'Unclaimed'],
    ['Reason', reason || 'No reason provided'],
    ['Closed', closedAt]
  ];
  rows.forEach(([k, v], i) => {
    const y = 215 + i * 40;
    drawText(ctx, `${k}:`, 70, y, '#85859B', 22);
    drawText(ctx, String(v), 230, y, '#FFFFFF', 22);
  });

  return canvas.toBuffer('image/png');
}