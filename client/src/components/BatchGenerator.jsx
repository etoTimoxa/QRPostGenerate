export default function BatchGenerator({
  batchPosters,
  onAdd,
  onUpdate,
  onRemove,
  onGeneratePDF,
  onGenerateZIP,
  isGenerating,
}) {
  return (
    <div className="form-group batch-section">
      <label className="form-label">Пакетная генерация</label>
      <p className="form-hint">До 10 постеров с разными ссылками</p>

      {batchPosters.map((p, i) => (
        <div key={i} className="batch-item">
          <input
            type="url"
            className="form-input"
            placeholder={`Ссылка для постера ${i + 2}`}
            value={p.url}
            onChange={(e) => onUpdate(i, { url: e.target.value })}
          />
          <button type="button" className="btn-icon" onClick={() => onRemove(i)} title="Удалить">
            ✕
          </button>
        </div>
      ))}

      {batchPosters.length < 9 && (
        <button type="button" className="btn-secondary btn-sm" onClick={onAdd}>
          + Добавить ещё постер
        </button>
      )}

      {batchPosters.length > 0 && (
        <div className="batch-actions">
          <button
            type="button"
            className="btn-secondary"
            disabled={isGenerating}
            onClick={onGeneratePDF}
          >
            Скачать все одним PDF
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={isGenerating}
            onClick={onGenerateZIP}
          >
            Скачать ZIP
          </button>
        </div>
      )}
    </div>
  );
}
