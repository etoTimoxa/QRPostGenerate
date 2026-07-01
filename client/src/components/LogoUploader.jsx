import { useRef, useState } from 'react';

export default function LogoUploader({
  logoPreview,
  logoInQR,
  logoPosition,
  onLogoChange,
  onLogoInQRChange,
  onLogoPositionChange,
}) {
  const fileRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    const allowed = ['image/png', 'image/jpeg', 'image/svg+xml'];
    if (!allowed.includes(file.type)) return;
    if (file.size > 5 * 1024 * 1024) return;
    onLogoChange(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div className="form-group">
      <label className="form-label">Логотип (опционально)</label>

      {!logoPreview ? (
        <div
          className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
        >
          <span>📁 Перетащите файл или нажмите для загрузки</span>
          <span className="drop-hint">PNG, JPG, SVG — до 5 MB</span>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml"
            hidden
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="logo-preview">
          <img src={logoPreview} alt="Логотип" />
          <button type="button" className="btn-danger btn-sm" onClick={() => onLogoChange(null)}>
            Удалить логотип
          </button>
        </div>
      )}

      {logoPreview && (
        <>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={logoInQR}
              onChange={(e) => onLogoInQRChange(e.target.checked)}
            />
            Разместить в центре QR-кода
          </label>

          {!logoInQR && (
            <div className="position-select">
              <label className="form-label">Позиция логотипа</label>
              <select
                value={logoPosition}
                onChange={(e) => onLogoPositionChange(e.target.value)}
                className="form-select"
              >
                <option value="top">Сверху</option>
                <option value="bottom">Снизу</option>
                <option value="inline">В блоке</option>
              </select>
            </div>
          )}
        </>
      )}
    </div>
  );
}
