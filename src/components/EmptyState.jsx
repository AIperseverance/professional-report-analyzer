import './EmptyState.css';

export default function EmptyState() {
  return (
    <div className="empty-state-card">
      <div className="es-inner">
        <div className="es-illustration-wrap">
          <div className="es-illustration">📋</div>
          <div className="es-glow" />
        </div>
        <h3>等待分析报告</h3>
        <p>导入 Word 文档或粘贴报告文本后，AI 将从多个维度生成评分、结构识别、段落诊断、问题分析、修改建议和优化示例。</p>
        <div className="es-tags">
          <span>专业性评分</span>
          <span>结构识别</span>
          <span>段落诊断</span>
          <span>修改建议</span>
          <span>教师视角</span>
        </div>
        <div className="es-flow">
          <div className="es-flow-step">
            <span className="es-flow-num">1</span>
            <span className="es-flow-label">导入报告</span>
          </div>
          <span className="es-flow-arrow">→</span>
          <div className="es-flow-step">
            <span className="es-flow-num">2</span>
            <span className="es-flow-label">选择模式</span>
          </div>
          <span className="es-flow-arrow">→</span>
          <div className="es-flow-step">
            <span className="es-flow-num">3</span>
            <span className="es-flow-label">开始分析</span>
          </div>
          <span className="es-flow-arrow">→</span>
          <div className="es-flow-step">
            <span className="es-flow-num">4</span>
            <span className="es-flow-label">查看结果</span>
          </div>
        </div>
      </div>
    </div>
  );
}
