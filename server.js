const express = require('express');
const cors = require('cors');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const archiver = require('archiver');

const { generatePosterPDF, generateMultiPagePDF, generatePrintInstructions } = require('./pdfGenerator');
const { generatePreviewPNG } = require('./previewGenerator');
const { getStyleList } = require('./stylePresets');
const { COLOR_PRESETS, EVENT_TEMPLATES } = require('./colorPresets');
const { validatePosterParams, parseFormBody } = require('./validators');
const { validateAndOptimizeLogo } = require('./logoValidator');
const { ensureFontsInstalled } = require('./fontConfig');

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Слишком много запросов. Подождите минуту.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api', apiLimiter);

function streamToBuffer(doc) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
}

function buildPosterParams(body, file) {
  const parsed = parseFormBody(body);
  return {
    ...parsed,
    logoBuffer: file ? file.buffer : null,
  };
}

app.get('/api/styles', (_req, res) => {
  res.json(getStyleList());
});

app.get('/api/color-presets', (_req, res) => {
  res.json(COLOR_PRESETS);
});

app.get('/api/event-templates', (_req, res) => {
  res.json(EVENT_TEMPLATES);
});

app.post('/api/logo/validate', upload.single('logo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ valid: false, error: 'Файл не загружен' });
  }

  const result = await validateAndOptimizeLogo(req.file.buffer, req.file.mimetype);
  res.json(result);
});

app.post('/api/generate-poster', upload.single('logo'), async (req, res) => {
  const errors = validatePosterParams(req.body, req.file);
  if (errors.length) {
    return res.status(400).json({ error: errors.join('; ') });
  }

  try {
    const params = buildPosterParams(req.body, req.file);
    const doc = await generatePosterPDF(params);
    const pdfBuffer = await streamToBuffer(doc);
    const timestamp = Date.now();
    const filename = `poster-${timestamp}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF generation error:', err);
    res.status(500).json({ error: 'Ошибка генерации PDF' });
  }
});

app.get('/api/preview', upload.none(), async (req, res) => {
  const errors = validatePosterParams(req.query, null);
  if (errors.length) {
    return res.status(400).json({ error: errors.join('; ') });
  }

  try {
    const params = buildPosterParams(req.query, null);
    if (req.query.logo_base64) {
      params.logoBuffer = Buffer.from(req.query.logo_base64, 'base64');
    }

    const pngBuffer = await generatePreviewPNG(params);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(pngBuffer);
  } catch (err) {
    console.error('Preview error:', err);
    res.status(500).json({ error: 'Ошибка генерации превью' });
  }
});

app.post('/api/preview', upload.single('logo'), async (req, res) => {
  const errors = validatePosterParams(req.body, req.file);
  if (errors.length) {
    return res.status(400).json({ error: errors.join('; ') });
  }

  try {
    const params = buildPosterParams(req.body, req.file);
    const pngBuffer = await generatePreviewPNG(params);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(pngBuffer);
  } catch (err) {
    console.error('Preview error:', err);
    res.status(500).json({ error: 'Ошибка генерации превью' });
  }
});

app.get('/api/print-instructions', (req, res) => {
  const errors = validatePosterParams(req.query, null);
  if (errors.length) {
    return res.status(400).json({ error: errors.join('; ') });
  }
  const params = buildPosterParams(req.query, null);
  const text = generatePrintInstructions(params);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="print-instructions.txt"');
  res.send(text);
});

app.post('/api/generate-batch', upload.any(), async (req, res) => {
  try {
    const postersJson = req.body.posters;
    if (!postersJson) {
      return res.status(400).json({ error: 'Не указаны постеры' });
    }

    const posters = JSON.parse(postersJson);
    if (!Array.isArray(posters) || posters.length === 0 || posters.length > 10) {
      return res.status(400).json({ error: 'От 1 до 10 постеров' });
    }

    const format = req.body.format || 'pdf';

    const posterParams = posters.map((p, i) => {
      const file = req.files?.find((f) => f.fieldname === `logo_${i}`);
      return {
        ...parseFormBody(p),
        logoBuffer: file ? file.buffer : (p.logo_base64 ? Buffer.from(p.logo_base64, 'base64') : null),
      };
    });

    for (const p of posterParams) {
      const errs = validatePosterParams(p, null);
      if (errs.length) {
        return res.status(400).json({ error: errs.join('; ') });
      }
    }

    if (format === 'zip') {
      const archive = archiver('zip', { zlib: { level: 9 } });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="posters-${Date.now()}.zip"`);
      archive.pipe(res);

      for (let i = 0; i < posterParams.length; i++) {
        const doc = await generatePosterPDF(posterParams[i]);
        const buf = await streamToBuffer(doc);
        archive.append(buf, { name: `poster-${i + 1}.pdf` });
      }

      await archive.finalize();
    } else {
      const doc = await generateMultiPagePDF(posterParams);
      const pdfBuffer = await streamToBuffer(doc);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="posters-${Date.now()}.pdf"`);
      res.send(pdfBuffer);
    }
  } catch (err) {
    console.error('Batch error:', err);
    res.status(500).json({ error: 'Ошибка пакетной генерации' });
  }
});

const clientDist = path.join(__dirname, 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  ensureFontsInstalled();
  console.log(`QR Poster Generator running on http://localhost:${PORT}`);
});
