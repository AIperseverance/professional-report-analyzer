import './ScoreOverview.css';

function getLevel(score) {
  if (score >= 90) return { color: '#059669', bg: '#ecfdf5', label: '表现优秀' };
  if (score >= 80) return { color: '#0891b2', bg: '#ecfeff', label: '表现较好' };
  if (score >= 70) return { color: '#d97706', bg: '#fffbeb', label: '基本合格' };
  if (score >= 60) return { color: '#ea580c', bg: '#fff7ed', label: '需要改进' };
  return { color: '#dc2626', bg: '#fef2f2', label: '需要改进' };
}

export default function ScoreOverview({ result }) {
  const { overallScore, summary, strengths } = result;
  const level = getLevel(overallScore);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (overallScore / 100) * circumference;

  return (
    <div className="so-wrapper">
      <div className="so-top">
        <div className="so-ring-wrap">
          <svg viewBox="0 0 136 136" width="150" height="150">
            <circle cx="68" cy="68" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="9" />
            <circle cx="68" cy="68" r={radius} fill="none" stroke={level.color} strokeWidth="9" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={offset} transform="rotate(-90 68 68)"
              style={{ transition: 'stroke-dashoffset 1.2s ease' }}
            />
            <text x="68" y="60" textAnchor="middle" fontSize="34" fontWeight="800" fill={level.color}>{overallScore}</text>
            <text x="68" y="82" textAnchor="middle" fontSize="13" fill="#94a3b8">/ 100</text>
          </svg>
          <span className="so-level-badge" style={{ background: level.bg, color: level.color, borderColor: level.color + '40' }}>{level.label}</span>
        </div>
        <div className="so-summary">
          <h4>综合评分</h4>
          <p>{summary}</p>
        </div>
      </div>
      <div className="so-strengths">
        <h4>主要优点</h4>
        <ul>{(strengths || []).slice(0, 4).map((s, i) => <li key={i}>{s}</li>)}</ul>
      </div>
    </div>
  );
}
