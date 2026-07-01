const QRCode = require('qrcode');
const { createCanvas, loadImage } = require('canvas');

/**
 * Generate QR code as PNG buffer with optional centered logo
 */
async function generateQRBuffer(url, sizePx, logoBuffer = null, options = {}) {
  const {
    darkColor = '#000000',
    lightColor = '#ffffff',
    errorCorrectionLevel = 'H',
  } = options;

  const canvas = createCanvas(sizePx, sizePx);
  const ctx = canvas.getContext('2d');

  await QRCode.toCanvas(canvas, url, {
    errorCorrectionLevel,
    margin: 2,
    width: sizePx,
    color: { dark: darkColor, light: lightColor },
  });

  if (logoBuffer) {
    await embedLogoInQR(ctx, canvas, logoBuffer, sizePx);
  }

  return canvas.toBuffer('image/png');
}

async function embedLogoInQR(ctx, canvas, logoBuffer, qrSize) {
  const logoSize = Math.round(qrSize * 0.2);
  const padding = Math.round(logoSize * 0.1);
  const bgSize = logoSize + padding * 2;
  const centerX = qrSize / 2;
  const centerY = qrSize / 2;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(centerX - bgSize / 2, centerY - bgSize / 2, bgSize, bgSize);

  try {
    const logo = await loadImage(logoBuffer);
    ctx.drawImage(
      logo,
      centerX - logoSize / 2,
      centerY - logoSize / 2,
      logoSize,
      logoSize
    );
  } catch {
    // Logo failed to load — QR without logo overlay
  }
}

/**
 * Calculate QR pixel size from page dimensions
 */
function calculateQRSize(contentWidth, qrSizePercent) {
  const percent = Math.min(70, Math.max(30, qrSizePercent || 50));
  return Math.round((contentWidth * percent) / 100);
}

module.exports = { generateQRBuffer, calculateQRSize, embedLogoInQR };
