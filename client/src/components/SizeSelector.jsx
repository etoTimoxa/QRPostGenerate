import { PAGE_SIZES } from '../constants';

export default function SizeSelector({ size, orientation, onSizeChange, onOrientationChange }) {
  return (
    <div className="form-group">
      <label className="form-label">Размер листа</label>
      <div className="radio-group">
        {Object.entries(PAGE_SIZES).map(([key, val]) => (
          <label key={key} className={`radio-card ${size === key ? 'active' : ''}`}>
            <input
              type="radio"
              name="size"
              value={key}
              checked={size === key}
              onChange={() => onSizeChange(key)}
            />
            <span className="radio-icon">{key === 'a4' ? '📄' : '📋'}</span>
            <span className="radio-title">{val.label}</span>
            <span className="radio-desc">{val.desc}</span>
          </label>
        ))}
      </div>

      <label className="form-label" style={{ marginTop: 16 }}>Ориентация</label>
      <div className="toggle-group">
        <button
          type="button"
          className={`toggle-btn ${orientation === 'portrait' ? 'active' : ''}`}
          onClick={() => onOrientationChange('portrait')}
        >
          <span className="orient-icon portrait">▯</span>
          Книжная
        </button>
        <button
          type="button"
          className={`toggle-btn ${orientation === 'landscape' ? 'active' : ''}`}
          onClick={() => onOrientationChange('landscape')}
        >
          <span className="orient-icon landscape">▭</span>
          Альбомная
        </button>
      </div>
    </div>
  );
}
