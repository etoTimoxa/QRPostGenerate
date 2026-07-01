const { registerFont } = require('canvas');
const { resolveFontPath } = require('./fontConfig');

let registered = false;

function ensureCanvasFonts() {
  if (registered) return;
  try {
    const regular = resolveFontPath('Inter-Regular');
    const bold = resolveFontPath('Inter-Bold');
    if (regular) registerFont(regular, { family: 'PosterFont' });
    if (bold) registerFont(bold, { family: 'PosterFont', weight: 'bold' });
    registered = true;
  } catch (err) {
    console.warn('Canvas fonts:', err.message);
  }
}

function setCanvasFont(ctx, size, bold = false) {
  ensureCanvasFonts();
  ctx.font = `${bold ? 'bold ' : ''}${size}px PosterFont, DejaVu Sans, Arial, sans-serif`;
}

module.exports = { ensureCanvasFonts, setCanvasFont };
