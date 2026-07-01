const sharp = require('sharp');

const MAX_OPTIMIZED_SIZE = 100 * 1024;

async function validateAndOptimizeLogo(fileBuffer, mimetype) {
  try {
    let pipeline = sharp(fileBuffer);
    const metadata = await pipeline.metadata();

    const result = {
      valid: true,
      width: metadata.width,
      height: metadata.height,
      needs_crop: metadata.width !== metadata.height,
      optimized_base64: null,
    };

    let optimized = fileBuffer;

    if (mimetype !== 'image/svg+xml') {
      optimized = await sharp(fileBuffer)
        .resize(200, 200, { fit: 'inside', withoutEnlargement: true })
        .png({ quality: 80, compressionLevel: 9 })
        .toBuffer();

      if (optimized.length > MAX_OPTIMIZED_SIZE) {
        optimized = await sharp(optimized)
          .png({ quality: 50, compressionLevel: 9 })
          .toBuffer();
      }
    }

    result.optimized_base64 = optimized.toString('base64');

    const logoAreaRatio = (Math.min(metadata.width, metadata.height) ** 2) /
      (Math.max(metadata.width, metadata.height) ** 2);
    if (logoAreaRatio < 0.5) {
      result.warning = 'Логотип сильно вытянут — рекомендуем квадратный формат';
    }

    return result;
  } catch (err) {
    return { valid: false, error: 'Не удалось обработать изображение' };
  }
}

module.exports = { validateAndOptimizeLogo };
