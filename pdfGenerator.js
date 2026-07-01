const PDFDocument = require('pdfkit');
const { generateQRBuffer, calculateQRSize } = require('./qrGenerator');
const { parseOptions } = require('./posterOptions');
const { registerPdfFonts, getFont } = require('./fontConfig');
const { drawTextBlock, centerX, layoutCentered } = require('./layoutHelper');

function registerFonts(doc) {
  registerPdfFonts(doc);
}

async function generatePosterPDF(params) {
  const opts = parseOptions(params);
  const doc = new PDFDocument({
    size: [opts.page.width, opts.page.height],
    margin: 0,
    autoFirstPage: false,
  });

  registerFonts(doc);
  doc.addPage({ size: [opts.page.width, opts.page.height], margin: 0 });
  await renderPosterPage(doc, opts);
  doc.end();
  return doc;
}

async function renderPosterPage(doc, opts) {
  const qrSizePt = calculateQRSize(opts.page.contentWidth, opts.qrSizePercent);
  const qrSizePx = Math.round(qrSizePt * 2);

  const qrBuffer = await generateQRBuffer(opts.url, qrSizePx, opts.logoBuffer, {
    darkColor: opts.qrDark,
    lightColor: opts.qrLight,
  });

  const { margin, contentWidth: cw, contentHeight: ch, width, height } = opts.page;

  doc.save();
  doc.rect(0, 0, width, height).fill(opts.bgColor);
  doc.restore();

  const x = margin;
  const y = margin;

  switch (opts.style) {
    case 'modern':
      await drawModern(doc, opts, qrBuffer, qrSizePt, x, y, cw, ch);
      break;
    case 'minimal':
      await drawMinimal(doc, opts, qrBuffer, qrSizePt, x, y, cw, ch);
      break;
    case 'bold':
      await drawBold(doc, opts, qrBuffer, qrSizePt, x, y, cw, ch);
      break;
    case 'frame':
      await drawFrame(doc, opts, qrBuffer, qrSizePt, x, y, cw, ch);
      break;
    default:
      await drawClassic(doc, opts, qrBuffer, qrSizePt, x, y, cw, ch);
  }
}

async function drawClassic(doc, opts, qrBuffer, qrSize, x, y, cw, ch) {
  doc.save();
  doc.rect(x, y, cw, ch).lineWidth(1.5).stroke(opts.primaryColor);
  doc.restore();

  const fonts = opts.styleConfig.fonts;
  const logoSize = 56;
  const titleSize = 26;
  const subtitleSize = 14;

  const blocks = [];

  if (opts.logoBufferSeparate && opts.logoPosition === 'top') {
    blocks.push({
      height: logoSize,
      draw: (top) => {
        drawLogo(doc, opts.logoBufferSeparate, centerX(x, cw, logoSize), top, logoSize);
        return top + logoSize;
      },
    });
  }

  if (opts.title) {
    blocks.push({
      height: titleSize + 8,
      draw: (top) => drawTextBlock(doc, opts.title, x, top, cw, {
        fontName: fonts.title,
        fontSize: titleSize,
        color: opts.textColor,
      }),
    });
  }

  blocks.push({
    height: qrSize,
    draw: (top) => {
      doc.image(qrBuffer, centerX(x, cw, qrSize), top, { width: qrSize, height: qrSize });
      return top + qrSize;
    },
  });

  if (opts.subtitle) {
    blocks.push({
      height: subtitleSize + 8,
      draw: (top) => drawTextBlock(doc, opts.subtitle, x, top, cw, {
        fontName: fonts.body,
        fontSize: subtitleSize,
        color: '#555555',
      }),
    });
  }

  layoutCentered(x, y, cw, ch, blocks, 22);

  if (opts.logoBufferSeparate && opts.logoPosition === 'bottom') {
    drawLogo(doc, opts.logoBufferSeparate, centerX(x, cw, 48), y + ch - 58, 48);
  }
}

async function drawModern(doc, opts, qrBuffer, qrSize, x, y, cw, ch) {
  const accentW = Math.round(cw * 0.22);
  const fonts = opts.styleConfig.fonts;

  doc.save();
  doc.rect(x, y, accentW, ch).fill(opts.primaryColor);
  doc.restore();

  if (opts.logoBufferSeparate) {
    drawLogo(doc, opts.logoBufferSeparate, x + accentW / 2, y + ch / 2 - 28, 52);
  }

  const rightX = x + accentW + 24;
  const rightW = cw - accentW - 24;

  if (opts.title) {
    drawTextBlock(doc, opts.title, rightX, y + 36, rightW, {
      fontName: fonts.title,
      fontSize: 24,
      color: opts.textColor,
      align: 'left',
    });
  }

  const qrY = y + (ch - qrSize) / 2;
  doc.image(qrBuffer, centerX(rightX, rightW, qrSize), qrY, { width: qrSize, height: qrSize });

  if (opts.subtitle) {
    drawTextBlock(doc, opts.subtitle, rightX, y + ch - 42, rightW, {
      fontName: fonts.body,
      fontSize: 12,
      color: '#666666',
      align: 'left',
    });
  }
}

async function drawMinimal(doc, opts, qrBuffer, qrSize, x, y, cw, ch) {
  const fonts = opts.styleConfig.fonts;

  doc.save();
  doc.rect(x + cw * 0.3, y + 12, cw * 0.4, 3).fill(opts.primaryColor);
  doc.restore();
  const blocks = [
    {
      height: qrSize,
      draw: (top) => {
        doc.image(qrBuffer, centerX(x, cw, qrSize), top, { width: qrSize, height: qrSize });
        return top + qrSize;
      },
    },
  ];

  if (opts.subtitle) {
    blocks.push({
      height: 20,
      draw: (top) => drawTextBlock(doc, opts.subtitle, x, top, cw, {
        fontName: fonts.body,
        fontSize: 14,
        color: '#555555',
      }),
    });
  }

  layoutCentered(x, y, cw, ch, blocks, 28);
}

async function drawBold(doc, opts, qrBuffer, qrSize, x, y, cw, ch) {
  const fonts = opts.styleConfig.fonts;
  const blocks = [];

  if (opts.title) {
    blocks.push({
      height: 34,
      draw: (top) => drawTextBlock(doc, opts.title, x, top, cw, {
        fontName: fonts.title,
        fontSize: 30,
        color: '#ffffff',
      }),
    });
  }

  blocks.push({
    height: qrSize,
    draw: (top) => {
      doc.image(qrBuffer, centerX(x, cw, qrSize), top, { width: qrSize, height: qrSize });
      return top + qrSize;
    },
  });

  if (opts.subtitle) {
    blocks.push({
      height: 20,
      draw: (top) => drawTextBlock(doc, opts.subtitle, x, top, cw, {
        fontName: fonts.body,
        fontSize: 15,
        color: '#ffffff',
      }),
    });
  }

  layoutCentered(x, y, cw, ch, blocks, 24);
}

async function drawFrame(doc, opts, qrBuffer, qrSize, x, y, cw, ch) {
  doc.save();
  doc.rect(x + 6, y + 6, cw - 12, ch - 12).lineWidth(1).stroke(opts.primaryColor);
  doc.rect(x + 18, y + 18, cw - 36, ch - 36).lineWidth(3).stroke(opts.primaryColor);
  doc.restore();

  const fonts = opts.styleConfig.fonts;

  if (opts.logoBufferSeparate) {
    drawLogo(doc, opts.logoBufferSeparate, x + 36, y + 36, 42);
  }

  const blocks = [];

  if (opts.title) {
    const titleW = Math.min(cw * 0.75, 340);
    const titleH = 34;
    blocks.push({
      height: titleH,
      draw: (top) => {
        const titleX = centerX(x, cw, titleW);
        doc.save();
        doc.roundedRect(titleX, top, titleW, titleH, 4).fill(opts.primaryColor);
        doc.restore();
        drawTextBlock(doc, opts.title, titleX, top + 9, titleW, {
          fontName: fonts.title,
          fontSize: 16,
          color: '#ffffff',
        });
        return top + titleH;
      },
    });
  }

  blocks.push({
    height: qrSize,
    draw: (top) => {
      doc.image(qrBuffer, centerX(x, cw, qrSize), top, { width: qrSize, height: qrSize });
      return top + qrSize;
    },
  });

  if (opts.subtitle) {
    blocks.push({
      height: 18,
      draw: (top) => drawTextBlock(doc, opts.subtitle, x, top, cw, {
        fontName: fonts.body,
        fontSize: 13,
        color: '#555555',
      }),
    });
  }

  layoutCentered(x, y + 10, cw, ch - 20, blocks, 20);
}

function drawLogo(doc, logoBuffer, leftX, topY, size) {
  try {
    doc.image(logoBuffer, leftX, topY, { width: size, height: size, fit: [size, size] });
  } catch {
    // skip broken logo
  }
}

function generatePrintInstructions(params) {
  const opts = parseOptions(params);
  const orientationLabel = params.orientation === 'landscape' ? 'альбомная' : 'книжная';
  const now = new Date().toLocaleString('ru-RU');

  return `ИНСТРУКЦИЯ ДЛЯ ПЕЧАТИ:

Формат: ${opts.page.label} (${opts.page.mm.width}×${opts.page.mm.height} мм)
Ориентация: ${orientationLabel}
Цветность: полноцвет (CMYK)
Бумага: мелованная матовая 150 г/м² (рекомендуется)
Поля под обрез: 10 мм с каждой стороны
Внимание: элементы не должны выходить за пределы полезной области
QR-код должен быть чётким, без смазывания
Минимальный размер QR: 25×25 мм

Сгенерировано: ${now}
`;
}

async function generateMultiPagePDF(posters) {
  const doc = new PDFDocument({ margin: 0, autoFirstPage: false });
  registerFonts(doc);

  for (const params of posters) {
    const opts = parseOptions(params);
    doc.addPage({ size: [opts.page.width, opts.page.height], margin: 0 });
    await renderPosterPage(doc, opts);
  }

  doc.end();
  return doc;
}

module.exports = {
  generatePosterPDF,
  generateMultiPagePDF,
  generatePrintInstructions,
};
