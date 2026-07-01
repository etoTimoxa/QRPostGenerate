import { useState, useEffect, useRef, useCallback } from 'react';
import { getAspectRatio, MARGIN_MM } from '../utils/dimensions';

export default function PosterPreview({ poster, buildFormData, onCheckQR }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showQrTooltip, setShowQrTooltip] = useState(false);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  const fetchPreview = useCallback(async () => {
    if (!poster.url || !/^https?:\/\/.+/i.test(poster.url.trim())) {
      setPreviewUrl(null);
      return;
    }

    setLoading(true);
    try {
      const formData = buildFormData(poster);
      const res = await fetch('/api/preview', { method: 'POST', body: formData });
      if (res.ok) {
        const blob = await res.blob();
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      }
    } catch {
      // preview failed silently
    } finally {
      setLoading(false);
    }
  }, [poster, buildFormData]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(fetchPreview, 500);
    return () => clearTimeout(debounceRef.current);
  }, [fetchPreview]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const downloadPNG = () => {
    if (!previewUrl) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = `preview-${Date.now()}.png`;
    a.click();
  };

  const aspectRatio = getAspectRatio(poster.size, poster.orientation);

  return (
    <div className={`preview-panel ${fullscreen ? 'fullscreen' : ''}`}>
      <div className="preview-toolbar">
        <h2>Предпросмотр</h2>
        <div className="preview-actions">
          <button type="button" className="btn-secondary btn-sm" onClick={() => setFullscreen(!fullscreen)}>
            {fullscreen ? 'Свернуть' : 'На весь экран'}
          </button>
          <button type="button" className="btn-secondary btn-sm" onClick={downloadPNG} disabled={!previewUrl}>
            Скачать PNG
          </button>
        </div>
      </div>

      <div className="preview-container" ref={containerRef}>
        <div className="margin-ruler margin-ruler-top">{MARGIN_MM}mm</div>
        <div className="margin-ruler margin-ruler-left">{MARGIN_MM}mm</div>
        <div className="margin-ruler margin-ruler-right">{MARGIN_MM}mm</div>
        <div className="margin-ruler margin-ruler-bottom">{MARGIN_MM}mm</div>

        <div
          className="preview-frame"
          style={{ aspectRatio: `${aspectRatio}` }}
        >
          {loading && <div className="preview-loading">Обновление...</div>}
          {!poster.url && (
            <div className="preview-placeholder">
              <span>Введите ссылку для предпросмотра</span>
            </div>
          )}
          {previewUrl && (
            <div
              className="preview-image-wrap"
              onMouseEnter={() => setShowQrTooltip(true)}
              onMouseLeave={() => setShowQrTooltip(false)}
            >
              <img src={previewUrl} alt="Предпросмотр постера" className="preview-image" />
              {showQrTooltip && (
                <div className="qr-tooltip">
                  <span>Проверьте: QR читается</span>
                  <button type="button" className="btn-check-qr" onClick={onCheckQR}>
                    Проверить
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
