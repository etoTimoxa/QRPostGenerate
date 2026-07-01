import { useState } from 'react';
import UrlInput from './UrlInput';
import SizeSelector from './SizeSelector';
import LogoUploader from './LogoUploader';
import StyleCards from './StyleCards';
import ColorPicker from './ColorPicker';
import BatchGenerator from './BatchGenerator';
import { EVENT_TEMPLATES } from '../constants';

export default function SettingsPanel({
  poster,
  updatePoster,
  setLogo,
  applyTemplate,
  generatePDF,
  generateBatch,
  batchPosters,
  addBatchPoster,
  updateBatchPoster,
  removeBatchPoster,
  isGenerating,
  error,
  onShowHistory,
  onShowPreview,
}) {
  const [templateNotice, setTemplateNotice] = useState('');
  const canGenerate = poster.url && /^https?:\/\/.+/i.test(poster.url.trim());

  const handleApplyTemplate = (template) => {
    applyTemplate(template);
    setTemplateNotice(`Шаблон «${template.name}» применён`);
    window.setTimeout(() => setTemplateNotice(''), 3000);
    document.getElementById('section-text')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="settings-panel">
      <div className="settings-header">
        <h1>Генератор постеров</h1>
        <p className="settings-subtitle">QR-коды для мероприятий — без Figma и дизайнера</p>
        <button type="button" className="btn-link" onClick={onShowHistory}>
          История генераций
        </button>
      </div>

      <section className="settings-section">
        <h2 className="section-title">Шаблоны мероприятий</h2>
        <div className="template-chips">
          {EVENT_TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`template-chip ${poster.activeTemplateId === t.id ? 'active' : ''}`}
              aria-pressed={poster.activeTemplateId === t.id}
              onClick={() => handleApplyTemplate(t)}
            >
              {t.name}
            </button>
          ))}
        </div>
        {templateNotice && <p className="template-notice">{templateNotice}</p>}
      </section>

      <section className="settings-section">
        <h2 className="section-title">1. Ссылка</h2>
        <UrlInput value={poster.url} onChange={(url) => updatePoster({ url })} />
      </section>

      <section className="settings-section">
        <h2 className="section-title">2. Размер</h2>
        <SizeSelector
          size={poster.size}
          orientation={poster.orientation}
          onSizeChange={(size) => updatePoster({ size })}
          onOrientationChange={(orientation) => updatePoster({ orientation })}
        />
      </section>

      <section className="settings-section">
        <h2 className="section-title">3. Логотип</h2>
        <LogoUploader
          logoPreview={poster.logoPreview}
          logoInQR={poster.logoInQR}
          logoPosition={poster.logoPosition}
          onLogoChange={setLogo}
          onLogoInQRChange={(logoInQR) => updatePoster({ logoInQR })}
          onLogoPositionChange={(logoPosition) => updatePoster({ logoPosition })}
        />
      </section>

      <section className="settings-section" id="section-text">
        <h2 className="section-title">4. Текст</h2>
        <div className="form-group">
          <label className="form-label">Заголовок</label>
          <input
            type="text"
            className="form-input"
            placeholder="Отсканируйте для участия"
            value={poster.title}
            maxLength={100}
            onChange={(e) => updatePoster({ title: e.target.value })}
          />
          <span className="char-count">{poster.title.length}/100</span>
        </div>
        <div className="form-group">
          <label className="form-label">Подпись</label>
          <textarea
            className="form-textarea"
            placeholder="Конференция TechDay 2026"
            value={poster.subtitle}
            maxLength={200}
            rows={2}
            onChange={(e) => updatePoster({ subtitle: e.target.value })}
          />
          <span className="char-count">{poster.subtitle.length}/200</span>
        </div>
      </section>

      <section className="settings-section">
        <h2 className="section-title">5. Стиль</h2>
        <StyleCards
          selected={poster.style}
          onSelect={(style) => updatePoster({ style })}
        />
        <ColorPicker
          primaryColor={poster.primaryColor}
          onChange={(primaryColor) => updatePoster({ primaryColor })}
        />
        <div className="form-group">
          <label className="form-label">
            Размер QR-кода: {poster.qrSizePercent}%
          </label>
          <input
            type="range"
            min={30}
            max={70}
            value={poster.qrSizePercent}
            onChange={(e) => updatePoster({ qrSizePercent: Number(e.target.value) })}
            className="form-range"
          />
          <div className="range-labels">
            <span>30%</span>
            <span>70%</span>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <BatchGenerator
          batchPosters={batchPosters}
          onAdd={addBatchPoster}
          onUpdate={updateBatchPoster}
          onRemove={removeBatchPoster}
          onGeneratePDF={() => generateBatch('pdf')}
          onGenerateZIP={() => generateBatch('zip')}
          isGenerating={isGenerating}
        />
      </section>

      {error && <div className="error-banner">{error}</div>}

      <div className="generate-actions">
        <button
          type="button"
          className="btn-primary btn-generate"
          disabled={!canGenerate || isGenerating}
          onClick={() => generatePDF()}
        >
          {isGenerating ? 'Генерация...' : 'Сгенерировать PDF'}
        </button>
        <button type="button" className="btn-secondary mobile-preview-btn" onClick={onShowPreview}>
          Предпросмотр
        </button>
      </div>
    </div>
  );
}
