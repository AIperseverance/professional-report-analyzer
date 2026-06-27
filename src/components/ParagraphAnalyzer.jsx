import './ParagraphAnalyzer.css';

export default function ParagraphAnalyzer({ paragraphs }) {
  if (!paragraphs || paragraphs.length === 0) return <p className="pa-empty">暂无段落分析数据。AI 分析后此处将展示逐段诊断结果。</p>;

  const types = ['背景', '观点', '论证', '案例', '总结', '反思', '其他'];
  const typeColors = { '背景': '#7c3aed', '观点': '#2563eb', '论证': '#d97706', '案例': '#059669', '总结': '#db2777', '反思': '#0891b2', '其他': '#64748b' };

  return (
    <div className="pa-timeline">
      {paragraphs.map((p, i) => {
        const color = typeColors[p.type] || '#64748b';
        return (
          <div key={i} className="pa-item">
            <div className="pa-line">
              <div className="pa-dot" style={{ background: color }}>{p.index}</div>
              {i < paragraphs.length - 1 && <div className="pa-connector" />}
            </div>
            <div className="pa-card">
              <div className="pa-card-top">
                <span className="pa-type-badge" style={{ background: color + '18', color }}>{p.type || '未分类'}</span>
                <span className="pa-summary">{p.summary}</span>
              </div>
              {p.problem && <div className="pa-problem">问题：{p.problem}</div>}
              {p.suggestion && <div className="pa-suggestion">建议：{p.suggestion}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
