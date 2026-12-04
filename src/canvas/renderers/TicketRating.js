import { createCanvas } from '@napi-rs/canvas';
import { gradientBg, glassPanel, drawText } from '../CanvasManager.js';

export function renderTicketRating({ rating, reviewer, staff, feedback }) {
  const W = 900, H = 340;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  gradientBg(ctx, W, H);
  glassPanel(ctx, 30, 30, W - 60, H - 60, 22);

  drawText(ctx, 'TICKET RATING', 70, 100, '#A7A2FF', 22, true);
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  drawText(ctx, stars, 70, 175, '#A7A2FF', 54, true);
  drawText(ctx, `${rating}/5`, 70, 230, '#FFFFFF', 26);
  drawText(ctx, `Reviewer: ${reviewer}`, 70, 270, '#85859B', 20);
  drawText(ctx, `Staff: ${staff || '—'}`, 70, 300, '#85859B', 20);
  if (feedback) drawText(ctx, feedback.slice(0, 70), 450, 200, '#FFFFFF', 20);

  return canvas.toBuffer('image/png');
}