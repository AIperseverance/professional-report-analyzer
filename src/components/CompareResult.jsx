import './CompareResult.css';

export default function CompareResult({ result }) {
  if (!result) return null;
  const { beforeScore, afterScore, improvementSummary, improvedAspects, remainingProblems, teacherComment, nextRevisionAdvice, mockMode } = result;
  const diff = afterScore - beforeScore;
  const improved = diff >= 0;

  return (
    <div className="cr-panel">
      {/* 顶部 */}
      <div className="cr-topbar">
        <h3>对比结果</h3>
        {mockMode && <span className="cr-demo-badge">演示模式</span>}
      </div>

      {/* 评分对比 — 大卡片 */}
      <div className="cr-score-stage">
        <div className={`cr-score-card cr-score-card-before`}>
          <span className="cr-score-card-label">修改前</span>
          <span className="cr-score-card-val">{beforeScore}<small>/100</small></span>
        </div>
        <div className="cr-score-arrow-block">
          <div className="cr-score-arrow-line" />
          <div className={`cr-score-diff-badge ${improved ? 'cr-diff-up' : 'cr-diff-down'}`}>
            {improved ? '↑' : '↓'} {Math.abs(diff)} 分
          </div>
          <div className="cr-score-arrow-line" />
        </div>
        <div className={`cr-score-card cr-score-card-after`}>
          <span className="cr-score-card-label">修改后</span>
          <span className="cr-score-card-val">{afterScore}<small>/100</small></span>
        </div>
      </div>

      {/* 提升总结 */}
      <div className={`cr-improvement-banner ${improved ? 'cr-banner-up' : 'cr-banner-down'}`}>
        {improved ? '📈' : '📉'} {improvementSummary}
      </div>

      {/* 改善方面 */}
      {improvedAspects && improvedAspects.length > 0 && (
        <div className="cr-section">
          <h4>✅ 改善方面</h4>
          <ul className="cr-list cr-list-good">
            {improvedAspects.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </div>
      )}

      {/* 仍存问题 */}
      {remainingProblems && remainingProblems.length > 0 && (
        <div className="cr-section">
          <h4>⚠️ 仍存在的问题</h4>
          <ul className="cr-list cr-list-warn">
            {remainingProblems.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        </div>
      )}

      {/* 教师评语 */}
      {teacherComment && (
        <div className="cr-section">
          <h4>👨‍🏫 教师评价</h4>
          <div className="cr-teacher">{teacherComment}</div>
        </div>
      )}

      {/* 下一轮建议 */}
      {nextRevisionAdvice && nextRevisionAdvice.length > 0 && (
        <div className="cr-section">
          <h4>📝 下一轮修改建议</h4>
          <ul className="cr-list cr-list-next">
            {nextRevisionAdvice.map((a, i) => <li key={i}><span className="cr-next-num">{i + 1}</span>{a}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
