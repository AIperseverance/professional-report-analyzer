import './DocumentInfo.css';

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

export default function DocumentInfo({ docInfo, onClearFile }) {
  if (!docInfo) return null;
  const t = new Date(docInfo.loadedAt);
  const time = `${t.getHours().toString().padStart(2,'0')}:${t.getMinutes().toString().padStart(2,'0')}:${t.getSeconds().toString().padStart(2,'0')}`;

  return (
    <div className="di-card">
      <div className="di-header">
        <span className="di-icon">📄</span>
        <span className="di-filename" title={docInfo.fileName}>{docInfo.fileName}</span>
        <button className="di-clear-btn" onClick={onClearFile} title="清除文件信息">✕</button>
      </div>
      <div className="di-meta">
        <span className="di-meta-item">{formatSize(docInfo.fileSize)}</span>
        <span className="di-meta-dot">·</span>
        <span className="di-meta-item">{docInfo.fileType}</span>
        <span className="di-meta-dot">·</span>
        <span className="di-meta-item">{docInfo.text.length} 字</span>
        <span className="di-meta-dot">·</span>
        <span className="di-meta-item">{time}</span>
      </div>
      {docInfo.truncated && (
        <div className="di-truncated">⚠️ 原文 {docInfo.originalLength} 字，已自动截取前 12000 字。</div>
      )}
    </div>
  );
}
