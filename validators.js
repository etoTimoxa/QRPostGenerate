const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/svg+xml'];
const MAX_LOGO_SIZE = 5 * 1024 * 1024;

function isValidUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return /^https?:\/\/.+/i.test(url.trim());
}

function validatePosterParams(body, file) {
  const errors = [];

  if (!isValidUrl(body.url)) {
    errors.push('URL должен начинаться с http:// или https://');
  }

  if (body.size && !['a4', 'a3'].includes(body.size)) {
    errors.push('Размер должен быть a4 или a3');
  }

  if (body.orientation && !['portrait', 'landscape'].includes(body.orientation)) {
    errors.push('Ориентация должна быть portrait или landscape');
  }

  if (body.style && !['classic', 'modern', 'minimal', 'bold', 'frame'].includes(body.style)) {
    errors.push('Недопустимый стиль');
  }

  if (body.title && body.title.length > 100) {
    errors.push('Заголовок не более 100 символов');
  }

  if (body.subtitle && body.subtitle.length > 200) {
    errors.push('Подпись не более 200 символов');
  }

  const qrPercent = Number(body.qr_size_percent);
  if (body.qr_size_percent && (qrPercent < 30 || qrPercent > 70)) {
    errors.push('Размер QR должен быть от 30% до 70%');
  }

  if (body.primary_color && !/^#[0-9a-fA-F]{6}$/.test(body.primary_color)) {
    errors.push('primary_color должен быть в формате #RRGGBB');
  }

  if (body.background_color && !/^#[0-9a-fA-F]{6}$/.test(body.background_color)) {
    errors.push('background_color должен быть в формате #RRGGBB');
  }

  if (file) {
    if (file.size > MAX_LOGO_SIZE) {
      errors.push('Размер логотипа не более 5MB');
    }
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      errors.push('Логотип: только PNG, JPG или SVG');
    }
  }

  return errors;
}

function parseFormBody(body) {
  return {
    url: (body.url || '').trim(),
    size: body.size || 'a4',
    orientation: body.orientation || 'portrait',
    title: body.title || '',
    subtitle: body.subtitle || '',
    style: body.style || 'classic',
    primary_color: body.primary_color || undefined,
    background_color: body.background_color || undefined,
    logo_position: body.logo_position || 'top',
    qr_size_percent: Number(body.qr_size_percent) || 50,
    logoInQR: body.logo_in_qr !== 'false' && body.logo_in_qr !== false,
  };
}

module.exports = {
  isValidUrl,
  validatePosterParams,
  parseFormBody,
  ALLOWED_MIME,
  MAX_LOGO_SIZE,
};
