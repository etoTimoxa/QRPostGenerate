import { useEffect, useState } from 'react';
import { STYLES as FALLBACK_STYLES } from '../constants';

export default function StyleCards({ selected, onSelect }) {
  const [styles, setStyles] = useState(FALLBACK_STYLES.map((s) => ({ ...s, preview_thumb: null })));

  useEffect(() => {
    fetch('/api/styles')
      .then((r) => r.json())
      .then(setStyles)
      .catch(() => {});
  }, []);

  return (
    <div className="form-group">
      <label className="form-label">Стиль оформления</label>
      <div className="style-grid">
        {styles.map((style) => (
          <button
            key={style.id}
            type="button"
            className={`style-card ${selected === style.id ? 'active' : ''}`}
            aria-pressed={selected === style.id}
            onClick={() => onSelect(style.id)}
          >
            {style.preview_thumb ? (
              <img src={style.preview_thumb} alt="" className="style-thumb" draggable={false} />
            ) : (
              <div className={`style-thumb-placeholder style-${style.id}`} />
            )}
            <span className="style-name">{style.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
