import './SuggestionList.css';

export default function SuggestionList({ suggestions }) {
  if (!suggestions || suggestions.length === 0) return <p className="sl-empty">暂无修改建议。</p>;
  return (
    <div className="sl-list">
      {suggestions.map((s, i) => (
        <div key={i} className="sl-card">
          <div className="sl-num">{i + 1}</div>
          <div className="sl-body">
            <h4 className="sl-title">{s.title}</h4>
            <p className="sl-action">{s.action}</p>
            {s.expectedEffect && (
              <div className="sl-effect">
                <span className="sl-effect-tag">预期效果</span>
                {s.expectedEffect}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
