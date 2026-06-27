import { useState, useEffect } from 'react';
import './RevisionAssistant.css';

const LS_KEY = 'revision_checklist';

export default function RevisionAssistant({ data }) {
  const [checked, setChecked] = useState({});

  useEffect(() => {
    if (data) {
      try { const saved = JSON.parse(localStorage.getItem(LS_KEY + '_' + (data.priorityTasks?.[0] || 'default')) || '{}'); setChecked(saved); } catch { setChecked({}); }
    }
  }, [data]);

  const toggle = (key) => {
    const next = { ...checked, [key]: !checked[key] };
    setChecked(next);
    try { localStorage.setItem(LS_KEY + '_' + (data.priorityTasks?.[0] || 'default'), JSON.stringify(next)); } catch {}
  };

  if (!data) return <p className="ra-empty">暂无修改助手数据。</p>;

  const { priorityTasks, titleSuggestions, abstractDraft, conclusionDraft } = data;

  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); } catch {}
    // visual feedback could go here
  };

  return (
    <div className="ra-wrapper">
      {/* 优先修改任务 */}
      {priorityTasks && priorityTasks.length > 0 && (
        <div className="ra-section">
          <h4>优先修改清单</h4>
          <div className="ra-check-list">
            {priorityTasks.map((task, i) => {
              const key = `task_${i}`;
              return (
                <label key={i} className={`ra-check-item ${checked[key] ? 'ra-done' : ''}`}>
                  <input type="checkbox" checked={!!checked[key]} onChange={() => toggle(key)} />
                  <span className="ra-check-num">{i + 1}</span>
                  <span className="ra-check-text">{task}</span>
                  {checked[key] && <span className="ra-check-done-tag">已修改</span>}
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 标题建议 */}
      {titleSuggestions && titleSuggestions.length > 0 && (
        <div className="ra-section">
          <h4>推荐标题</h4>
          {titleSuggestions.map((t, i) => (
            <div key={i} className="ra-suggestion-row">
              <span className="ra-row-num">{i + 1}</span>
              <span className="ra-row-text">{t}</span>
              <button className="ra-copy-btn" onClick={() => copyText(t)}>复制</button>
            </div>
          ))}
        </div>
      )}

      {/* 摘要草稿 */}
      {abstractDraft && (
        <div className="ra-section">
          <h4>摘要草稿</h4>
          <div className="ra-draft-box">{abstractDraft}</div>
          <button className="ra-copy-btn ra-copy-block" onClick={() => copyText(abstractDraft)}>复制摘要</button>
        </div>
      )}

      {/* 结尾草稿 */}
      {conclusionDraft && (
        <div className="ra-section">
          <h4>结尾优化</h4>
          <div className="ra-draft-box">{conclusionDraft}</div>
          <button className="ra-copy-btn ra-copy-block" onClick={() => copyText(conclusionDraft)}>复制结尾</button>
        </div>
      )}
    </div>
  );
}
