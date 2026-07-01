import { useState } from 'react';
import SettingsPanel from '../components/SettingsPanel';
import PosterPreview from '../components/PosterPreview';
import HistoryDrawer from '../components/HistoryDrawer';
import QRChecker from '../components/QRChecker';
import { usePosterGenerator } from '../hooks/usePosterGenerator';
import './Generator.css';

export default function Generator() {
  const [showHistory, setShowHistory] = useState(false);
  const [showQRChecker, setShowQRChecker] = useState(false);
  const [mobilePreview, setMobilePreview] = useState(false);

  const {
    poster,
    updatePoster,
    applyTemplate,
    setLogo,
    generatePDF,
    generateBatch,
    batchPosters,
    addBatchPoster,
    updateBatchPoster,
    removeBatchPoster,
    isGenerating,
    error,
    loadFromHistory,
    buildFormData,
  } = usePosterGenerator();

  return (
    <div className="generator-layout">
      <SettingsPanel
        poster={poster}
        updatePoster={updatePoster}
        setLogo={setLogo}
        applyTemplate={applyTemplate}
        generatePDF={generatePDF}
        generateBatch={generateBatch}
        batchPosters={batchPosters}
        addBatchPoster={addBatchPoster}
        updateBatchPoster={updateBatchPoster}
        removeBatchPoster={removeBatchPoster}
        isGenerating={isGenerating}
        error={error}
        onShowHistory={() => setShowHistory(true)}
        onShowPreview={() => setMobilePreview(true)}
      />

      <div className={`preview-column ${mobilePreview ? 'mobile-visible' : ''}`}>
        {mobilePreview && (
          <button
            type="button"
            className="mobile-close-preview"
            onClick={() => setMobilePreview(false)}
          >
            ← Назад к настройкам
          </button>
        )}
        <PosterPreview
          poster={poster}
          buildFormData={buildFormData}
          onCheckQR={() => setShowQRChecker(true)}
        />
      </div>

      <HistoryDrawer
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        onLoad={loadFromHistory}
      />

      <QRChecker
        isOpen={showQRChecker}
        onClose={() => setShowQRChecker(false)}
        qrDataUrl={poster.url ? null : null}
      />
    </div>
  );
}
