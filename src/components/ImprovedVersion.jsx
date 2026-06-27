import { useState } from 'react';
import './ImprovedVersion.css';

export default function ImprovedVersion({ text, rewriteSuggestions }) {
  const [copied, setCopied] = useState(false);
  const [copiedRewrite, setCopiedRewrite] = useState(null);

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* fallback */ }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const copyRewrite = async (t) => {
    try { await navigator.clipboard.writeText(t); } catch {}
    setCopiedRewrite(t); setTimeout(() => setCopiedRewrite(null), 2000);
  };

  if (!text && (!rewriteSuggestions || rewriteSuggestions.length === 0)) return <p className="iv-empty">暂无优化示例。</p>;

  return (
    <div className="iv-wrapper">
      {text && (
        <>
          <div className="iv-header">
            <h4>AI 优化示范</h4>
            <button className="iv-copy-btn" onClick={handleCopy}>{copied ? '已复制' : '复制此段'}</button>
          </div>
          <div className="iv-content">{text}</div>
          <p className="iv-note">以上为 AI 给出的示范性优化，非整篇重写。建议参考其表达方式自行修改全文。</p>
        </>
      )}

      {rewriteSuggestions && rewriteSuggestions.length > 0 && (
        <div className="iv-rewrites">
          <h4>可替换表达</h4>
          {rewriteSuggestions.map((item, i) => (
            <div key={i} className="iv-rewrite-card">
              <div className="iv-rewrite-row">
                <span className="iv-rewrite-label bad">原文</span>
                <span className="iv-rewrite-text">{item.original}</span>
              </div>
              <div className="iv-rewrite-row">
                <span className="iv-rewrite-label good">优化</span>
                <span className="iv-rewrite-text iv-rewrite-good">{item.better}</span>
                <button className="iv-copy-btn iv-copy-sm" onClick={() => copyRewrite(item.better)}>
                  {copiedRewrite === item.better ? '已复制' : '复制'}
                </button>
              </div>
              {item.reason && <div className="iv-rewrite-reason">{item.reason}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
