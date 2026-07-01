const { getFont } = require('./fontConfig');

function measureText(doc, text, width, fontName, fontSize) {
  if (!text) return 0;
  doc.font(getFont(fontName)).fontSize(fontSize);
  return doc.heightOfString(text, { width, align: 'center' });
}

function drawTextBlock(doc, text, x, y, width, { fontName, fontSize, color, align = 'center' }) {
  if (!text) return y;
  doc.font(getFont(fontName)).fontSize(fontSize).fillColor(color);
  doc.text(text, x, y, { width, align });
  return y + doc.heightOfString(text, { width, align });
}

function centerX(contentX, contentWidth, itemWidth) {
  return contentX + (contentWidth - itemWidth) / 2;
}

/**
 * Раскладывает блоки по вертикали по центру content-области.
 * blocks: [{ height: number, draw: (y) => number }]
 */
function layoutCentered(contentX, contentY, contentWidth, contentHeight, blocks, gap = 18) {
  const totalHeight = blocks.reduce((sum, b, i) => sum + b.height + (i ? gap : 0), 0);
  let y = contentY + Math.max(0, (contentHeight - totalHeight) / 2);

  for (let i = 0; i < blocks.length; i++) {
    y = blocks[i].draw(y);
    if (i < blocks.length - 1) y += gap;
  }
}

module.exports = { measureText, drawTextBlock, centerX, layoutCentered };
