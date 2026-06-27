import './Header.css';

export default function Header({ mockMode }) {
  return (
    <header className="tool-header">
      <div className="tool-header-left">
        <div className="tool-logo">📊</div>
        <div className="tool-title-group">
          <h1 className="tool-title">专业报告智能分析助手</h1>
          <p className="tool-subtitle">基于 DeepSeek API 的课程报告诊断、评分、修改与优化工具</p>
        </div>
      </div>
      <div className="tool-header-right">
        <span className={`tool-status ${mockMode ? 'status-demo' : 'status-live'}`}>
          <span className="status-dot" />
          {mockMode ? '演示模式' : 'DeepSeek API 已接入'}
        </span>
      </div>
    </header>
  );
}
