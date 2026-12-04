import { createCanvas } from '@napi-rs/canvas';
import { gradientBg, glassPanel, drawText } from '../CanvasManager.js';

export function renderTicketStatistics({ total, open, closed, claimed, avgRating }) {
  const W = 1000, H = 400;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  gradientBg(ctx, W, H);
  glassPanel(ctx, 30, 30, W - 60, H - 60, 22);

  drawText(ctx, 'TICKET STATISTICS', 70, 110, '#FFFFFF', 34, true);
  drawText(ctx, 'Overview of all tickets', 70, 145, '#85859B', 20);

  const stats = [
    { label: 'Total', value: total },
    { label: 'Open', value: open },
    { label: 'Closed', value: closed },
    { label: 'Claimed', value: claimed },
    { label: 'Avg Rating', value: avgRating ? avgRating.toFixed(1) : '—' }
  ];
  const startX = 70, cellW = (W - 140) / stats.length, y = 230;
  stats.forEach((s, i) => {
    const x = startX + i * cellW;
    drawText(ctx, String(s.value), x, y, '#A7A2FF', 44, true);
    drawText(ctx, s.label, x, y + 40, '#85859B', 20);
  });

  return canvas.toBuffer('image/png');
}