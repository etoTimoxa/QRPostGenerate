import { useState, useEffect } from 'react';
import { HISTORY_KEY } from '../constants';

export default function HistoryDrawer({ onLoad, isOpen, onClose }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (isOpen) {
      try {
        setHistory(JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'));
      } catch {
        setHistory([]);
      }
    }
  }, [isOpen]);

  const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY);
    setHistory([]);
  };

  if (!isOpen) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3>История генераций</h3>
          <button type="button" className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="drawer-body">
          {history.length === 0 ? (
            <p className="empty-state">Пока нет сохранённых постеров</p>
          ) : (
            history.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className="history-card"
                onClick={() => { onLoad(entry); onClose(); }}
              >
                {entry.thumbnail && <img src={entry.thumbnail} alt="" className="history-thumb" />}
                <div className="history-info">
                  <span className="history-url">{entry.url}</span>
                  <span className="history-date">
                    {new Date(entry.date).toLocaleString('ru-RU')}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
        {history.length > 0 && (
          <div className="drawer-footer">
            <button type="button" className="btn-secondary" onClick={clearHistory}>
              Очистить историю
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
