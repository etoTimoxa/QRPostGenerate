const { createCanvas } = require('canvas');
const { generateQRBuffer, calculateQRSize } = require('./qrGenerator');
const { parseOptions } = require('./posterOptions');
const { setCanvasFont } = require('./canvasFonts');

const PREVIEW_WIDTH = 800;

async function generatePreviewPNG(params) {
  const opts = parseOptions(params);
  const page = opts.page;
  const scale = PREVIEW_WIDTH / page.width;
  const height = Math.round(page.height * scale);

  const canvas = createCanvas(PREVIEW_WIDTH, height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = opts.bgColor;
  ctx.fillRect(0, 0, PREVIEW_WIDTH, height);

  const margin = page.margin * scale;
  const cw = page.contentWidth * scale;
  const ch = page.contentHeight * scale;
  const x = margin;
  const y = margin;

  const qrSizePt = calculateQRSize(page.contentWidth, opts.qrSizePercent);
  const qrSize = qrSizePt * scale;
  const qrSizePx = Math.round(qrSizePt * 2);

  const qrBuffer = await generateQRBuffer(opts.url, qrSizePx, opts.logoBuffer, {
    darkColor: opts.qrDark,
    lightColor: opts.qrLight,
  });

  const qrImg = await loadImageFromBuffer(qrBuffer);

  switch (opts.style) {
    case 'modern':
      drawModernPreview(ctx, opts, qrImg, qrSize, x, y, cw, ch, scale);
      break;
    case 'minimal':
      drawMinimalPreview(ctx, opts, qrImg, qrSize, x, y, cw, ch);
      break;
    case 'bold':
      drawBoldPreview(ctx, opts, qrImg, qrSize, x, y, cw, ch);
      break;
    case 'frame':
      drawFramePreview(ctx, opts, qrImg, qrSize, x, y, cw, ch);
      break;
    default:
      drawClassicPreview(ctx, opts, qrImg, qrSize, x, y, cw, ch);
  }

  drawMarginGuides(ctx, PREVIEW_WIDTH, height, margin);

  return canvas.toBuffer('image/png');
}

function loadImageFromBuffer(buffer) {
  const { loadImage } = require('canvas');
  return loadImage(buffer);
}

function drawMarginGuides(ctx, width, height, margin) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,0,0,0.5)';
  ctx.font = '10px sans-serif';
  ctx.fillText('20mm', margin + 4, margin - 4);
}

function drawClassicPreview(ctx, opts, qrImg, qrSize, x, y, cw, ch) {
  ctx.strokeStyle = opts.primaryColor;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, cw, ch);

  const titleSize = 26 * (cw / 480);
  const subtitleSize = 14 * (cw / 480);
  const gap = 22;
  const titleH = opts.title ? titleSize + 8 : 0;
  const subH = opts.subtitle ? subtitleSize + 8 : 0;
  const total = titleH + (titleH ? gap : 0) + qrSize + (subH ? gap : 0) + subH;
  let currentY = y + (ch - total) / 2;

  if (opts.title) {
    ctx.fillStyle = opts.textColor;
    setCanvasFont(ctx, titleSize, true);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(opts.title, x + cw / 2, currentY);
    currentY += titleH + gap;
  }

  ctx.drawImage(qrImg, x + (cw - qrSize) / 2, currentY, qrSize, qrSize);
  currentY += qrSize + gap;

  if (opts.subtitle) {
    ctx.fillStyle = '#555555';
    setCanvasFont(ctx, subtitleSize, false);
    ctx.fillText(opts.subtitle, x + cw / 2, currentY);
  }
}

function drawModernPreview(ctx, opts, qrImg, qrSize, x, y, cw, ch) {
  const accentW = cw * 0.22;
  ctx.fillStyle = opts.primaryColor;
  ctx.fillRect(x, y, accentW, ch);

  const rightX = x + accentW + 15;
  const rightW = cw - accentW - 15;

  if (opts.title) {
    ctx.fillStyle = opts.textColor;
    setCanvasFont(ctx, 22 * (cw / 480), true);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(opts.title, rightX, y + 36);
  }

  const qrX = rightX + (rightW - qrSize) / 2;
  const qrY = y + (ch - qrSize) / 2;
  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

  if (opts.subtitle) {
    ctx.fillStyle = '#666666';
    setCanvasFont(ctx, 12 * (cw / 480), false);
    ctx.fillText(opts.subtitle, rightX, y + ch - 18);
  }
}

function drawMinimalPreview(ctx, opts, qrImg, qrSize, x, y, cw, ch) {
  ctx.fillStyle = opts.primaryColor;
  ctx.fillRect(x + cw * 0.3, y + 10, cw * 0.4, 3);

  const subH = opts.subtitle ? 24 : 0;
  const gap = 28;
  const total = qrSize + (subH ? gap + subH : 0);
  const startY = y + (ch - total) / 2;

  ctx.drawImage(qrImg, x + (cw - qrSize) / 2, startY, qrSize, qrSize);

  if (opts.subtitle) {
    ctx.fillStyle = '#555555';
    setCanvasFont(ctx, 14 * (cw / 480), false);
    ctx.textAlign = 'center';
    ctx.fillText(opts.subtitle, x + cw / 2, startY + qrSize + gap);
  }
}

function drawBoldPreview(ctx, opts, qrImg, qrSize, x, y, cw, ch) {
  const titleH = opts.title ? 36 : 0;
  const subH = opts.subtitle ? 22 : 0;
  const gap = 24;
  const total = titleH + (titleH ? gap : 0) + qrSize + (subH ? gap + subH : 0);
  let currentY = y + (ch - total) / 2;

  if (opts.title) {
    ctx.fillStyle = '#ffffff';
    setCanvasFont(ctx, 28 * (cw / 480), true);
    ctx.textAlign = 'center';
    ctx.fillText(opts.title, x + cw / 2, currentY + titleH);
    currentY += titleH + gap;
  } else {
    currentY = y + (ch - qrSize - (subH ? gap + subH : 0)) / 2;
  }

  ctx.drawImage(qrImg, x + (cw - qrSize) / 2, currentY, qrSize, qrSize);

  if (opts.subtitle) {
    ctx.fillStyle = '#ffffff';
    setCanvasFont(ctx, 14 * (cw / 480), false);
    ctx.fillText(opts.subtitle, x + cw / 2, currentY + qrSize + gap);
  }
}

function drawFramePreview(ctx, opts, qrImg, qrSize, x, y, cw, ch) {
  ctx.strokeStyle = opts.primaryColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 5, y + 5, cw - 10, ch - 10);
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 12, y + 12, cw - 24, ch - 24);

  if (opts.title) {
    const titleW = Math.min(cw * 0.75, 220);
    const titleX = x + (cw - titleW) / 2;
    ctx.fillStyle = opts.primaryColor;
    ctx.fillRect(titleX, y + 35, titleW, 28);
    ctx.fillStyle = '#ffffff';
    setCanvasFont(ctx, 14 * (cw / 480), true);
    ctx.textAlign = 'center';
    ctx.fillText(opts.title, x + cw / 2, y + 54);
  }

  const subH = opts.subtitle ? 20 : 0;
  const titleBlock = opts.title ? 70 : 0;
  const total = titleBlock + qrSize + (subH ? 20 + subH : 0);
  const startY = y + (ch - total) / 2 + titleBlock * 0.5;
  ctx.drawImage(qrImg, x + (cw - qrSize) / 2, startY, qrSize, qrSize);

  if (opts.subtitle) {
    ctx.fillStyle = '#555555';
    setCanvasFont(ctx, 12 * (cw / 480), false);
    ctx.fillText(opts.subtitle, x + cw / 2, startY + qrSize + 22);
  }
}

module.exports = { generatePreviewPNG, PREVIEW_WIDTH };
