import { useState, useEffect, useCallback } from 'react';

function isValidUrl(url) {
  return /^https?:\/\/.+/i.test((url || '').trim());
}

export default function UrlInput({ value, onChange }) {
  const [valid, setValid] = useState(false);

  useEffect(() => {
    setValid(isValidUrl(value));
  }, [value]);

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onChange(text.trim());
    } catch {
      // clipboard denied
    }
  };

  return (
    <div className="form-group">
      <label className="form-label">Ссылка для QR-кода *</label>
      <div className="input-with-action">
        <input
          type="url"
          className={`form-input ${valid ? 'valid' : value ? 'invalid' : ''}`}
          placeholder="https://example.com/event"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {valid && <span className="input-icon valid-icon" title="URL корректный">✓</span>}
      </div>
      <button type="button" className="btn-secondary btn-sm" onClick={pasteFromClipboard}>
        Вставить из буфера
      </button>
    </div>
  );
}
