import React from 'react';
import './HistoryPanel.css';

const STORAGE_KEY = 'report_analyzer_history';
const MAX_HISTORY = 5;

export function loadHistory() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}

export function saveHistory(entry) {
  const history = loadHistory();
  history.unshift({ ...entry, time: Date.now() });
  if (history.length > MAX_HISTORY) history.length = MAX_HISTORY;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
}

export function deleteHistoryItem(index) {
  const history = loadHistory();
  history.splice(index, 1);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export default function HistoryPanel({ onRestore, refreshKey }) {
  const [history, setHistory] = React.useState(loadHistory());

  React.useEffect(() => { setHistory(loadHistory()); }, [refreshKey]);

  const handleClear = () => { clearHistory(); setHistory([]); };
  const handleDelete = (i) => { deleteHistoryItem(i); setHistory(loadHistory()); };

  if (history.length === 0) return null;

  const formatTime = (ts) => {
    const d = new Date(ts);
    return `${d.getMonth()+1}/${d.getDate()} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
  };

  return (
    <div className="hp-panel">
      <div className="hp-header">
        <h4>最近分析记录</h4>
        <button className="hp-clear-btn" onClick={handleClear}>清空</button>
      </div>
      {history.map((h, i) => (
        <div key={i} className="hp-item" onClick={() => onRestore(h)}>
          <div className="hp-item-top">
            <span className="hp-type">{h.reportType}</span>
            <span className="hp-mode">{h.analysisMode}</span>
            <span className="hp-score" style={{ color: h.overallScore >= 80 ? '#059669' : h.overallScore >= 60 ? '#d97706' : '#dc2626' }}>{h.overallScore}分</span>
          </div>
          <div className="hp-preview">{h.preview}</div>
          <div className="hp-item-footer">
            <span className="hp-time">{formatTime(h.time)}</span>
            <button className="hp-del-btn" onClick={(e) => { e.stopPropagation(); handleDelete(i); }}>删除</button>
          </div>
        </div>
      ))}
    </div>
  );
}
