import { useState } from 'react';
import './TeacherView.css';

export default function TeacherView({ teacherView, checklist }) {
  const [copied, setCopied] = useState(false);
  if (!teacherView && (!checklist || checklist.length === 0)) return <p className="tv-empty">暂无教师评价。</p>;

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(teacherView); } catch { /* fallback */ }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="tv-wrapper">
      {teacherView && (
        <div className="tv-comment">
          <div className="tv-comment-header">
            <span className="tv-avatar">👨‍🏫</span>
            <h4>教师视角评价</h4>
            <button className="tv-copy-btn" onClick={handleCopy}>{copied ? '已复制' : '复制评语'}</button>
          </div>
          <p>{teacherView}</p>
        </div>
      )}
      {checklist && checklist.length > 0 && (
        <div className="tv-checklist">
          <h4>报告自查清单</h4>
          {checklist.map((item, i) => (
            <label key={i} className="tv-check-item">
              <input type="checkbox" />
              <span>{item}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
