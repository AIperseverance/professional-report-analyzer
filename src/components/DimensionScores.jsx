import './DimensionScores.css';

const LABELS = {
  professionalism: '专业性',
  structure: '结构完整度',
  logic: '逻辑严密性',
  language: '语言表达',
  academicNorms: '学术规范',
  reflection: '反思深度',
};

const COLORS = {
  professionalism: '#2563eb',
  structure: '#059669',
  logic: '#d97706',
  language: '#0891b2',
  academicNorms: '#7c3aed',
  reflection: '#db2777',
};

export default function DimensionScores({ scores }) {
  return (
    <div className="ds-list">
      {Object.entries(scores).map(([key, score]) => (
        <div key={key} className="ds-item">
          <div className="ds-header">
            <span className="ds-label">{LABELS[key] || key}</span>
            <span className="ds-score" style={{ color: COLORS[key] }}>{score}</span>
          </div>
          <div className="ds-track">
            <div className="ds-fill" style={{ width: `${score}%`, background: COLORS[key] }} />
          </div>
        </div>
      ))}
    </div>
  );
}
