import './ProblemList.css';

const SEVERITY_CONFIG = { '轻微': { color: '#d97706', bg: '#fffbeb' }, '中等': { color: '#ea580c', bg: '#fff7ed' }, '严重': { color: '#dc2626', bg: '#fef2f2' } };

export default function ProblemList({ problems }) {
  if (!problems || problems.length === 0) return <p className="pl-empty">未发现明显问题。</p>;
  return (
    <div className="pl-list">
      {problems.map((p, i) => {
        const sev = SEVERITY_CONFIG[p.severity] || SEVERITY_CONFIG['中等'];
        return (
          <div key={i} className="pl-card">
            <div className="pl-card-header">
              <span className="pl-card-num">{i + 1}</span>
              <span className="pl-card-title">{p.title}</span>
              <span className="pl-severity" style={{ background: sev.bg, color: sev.color }}>{p.severity}</span>
            </div>
            <p className="pl-detail">{p.detail}</p>
            {p.example && (
              <div className="pl-example">
                <span className="pl-example-tag">原文示例</span>
                {p.example}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
