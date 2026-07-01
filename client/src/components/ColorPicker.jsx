import { COLOR_PRESETS } from '../constants';

export default function ColorPicker({ primaryColor, onChange }) {
  return (
    <div className="form-group">
      <label className="form-label">Основной цвет</label>
      <div className="color-presets">
        {COLOR_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`color-swatch ${primaryColor === preset.hex ? 'active' : ''}`}
            style={{ backgroundColor: preset.hex }}
            title={preset.name}
            onClick={() => onChange(preset.hex)}
          />
        ))}
      </div>
      <div className="custom-color">
        <input
          type="color"
          value={primaryColor}
          onChange={(e) => onChange(e.target.value)}
          className="color-input"
        />
        <input
          type="text"
          value={primaryColor}
          onChange={(e) => {
            if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) onChange(e.target.value);
          }}
          className="form-input hex-input"
          placeholder="#000000"
          maxLength={7}
        />
      </div>
    </div>
  );
}
