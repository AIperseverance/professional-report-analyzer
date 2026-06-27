import { useState } from 'react';
import FileUploader from './FileUploader';
import DocumentInfo from './DocumentInfo';
import './ComparePanel.css';

export default function ComparePanel({ onCompare, comparing, onExit }) {
  const [beforeText, setBeforeText] = useState('');
  const [afterText, setAfterText] = useState('');
  const [beforeDocInfo, setBeforeDocInfo] = useState(null);
  const [afterDocInfo, setAfterDocInfo] = useState(null);
  const [compareError, setCompareError] = useState(null);

  const beforeLen = beforeText.trim().length;
  const afterLen = afterText.trim().length;
  const lenDiffWarn = beforeLen > 100 && afterLen > 100 && Math.abs(beforeLen - afterLen) / Math.max(beforeLen, afterLen) > 0.5;
  const canCompare = beforeLen >= 100 && afterLen >= 100 && !comparing;

  const handleSubmit = () => {
    setCompareError(null);
    if (beforeLen < 100 || afterLen < 100) {
      setCompareError('两边文本均需至少 100 字，建议补充完整报告内容后再进行对比。');
      return;
    }
    onCompare(beforeText.trim(), afterText.trim(), '课程学习报告');
  };

  const handleClear = () => {
    setBeforeText('');
    setAfterText('');
    setBeforeDocInfo(null);
    setAfterDocInfo(null);
    setCompareError(null);
  };

  return (
    <div className="cp-panel">
      {/* 顶部标题栏 */}
      <div className="cp-header">
        <div className="cp-header-left">
          <h3>对比分析</h3>
          <p>分别导入或粘贴修改前后的报告，对比修改效果</p>
        </div>
        <button className="cp-back-btn" onClick={onExit}>← 返回分析</button>
      </div>

      {/* 两列编辑器 */}
      <div className="cp-editor-grid">
        {/* ===== 修改前 ===== */}
        <div className="cp-col cp-col-before">
          <div className="cp-col-header">
            <span className="cp-col-tag cp-tag-before">修改前版本</span>
            <span className={`cp-char-count ${beforeLen < 100 && beforeLen > 0 ? 'warn' : ''}`}>
              {beforeLen === 0 ? '—' : `${beforeLen} 字`}
            </span>
          </div>
          <FileUploader
            label="导入修改前文档"
            compact
            onFileLoaded={(info) => { setBeforeText(info.text); setBeforeDocInfo(info); }}
            loading={comparing}
          />
          <DocumentInfo docInfo={beforeDocInfo} onClearFile={() => setBeforeDocInfo(null)} />
          <textarea
            className="cp-textarea"
            value={beforeText}
            onChange={(e) => setBeforeText(e.target.value)}
            placeholder="粘贴修改前的报告文本..."
          />
        </div>

        {/* ===== VS 分隔 ===== */}
        <div className="cp-vs">
          <span className="cp-vs-badge">VS</span>
        </div>

        {/* ===== 修改后 ===== */}
        <div className="cp-col cp-col-after">
          <div className="cp-col-header">
            <span className="cp-col-tag cp-tag-after">修改后版本</span>
            <span className={`cp-char-count ${afterLen < 100 && afterLen > 0 ? 'warn' : ''}`}>
              {afterLen === 0 ? '—' : `${afterLen} 字`}
            </span>
          </div>
          <FileUploader
            label="导入修改后文档"
            compact
            onFileLoaded={(info) => { setAfterText(info.text); setAfterDocInfo(info); }}
            loading={comparing}
          />
          <DocumentInfo docInfo={afterDocInfo} onClearFile={() => setAfterDocInfo(null)} />
          <textarea
            className="cp-textarea"
            value={afterText}
            onChange={(e) => setAfterText(e.target.value)}
            placeholder="粘贴修改后的报告文本..."
          />
        </div>
      </div>

      {/* 警告/错误 */}
      {lenDiffWarn && (
        <div className="cp-warn">⚠️ 两版文本长度差异较大，建议确认是否为同一篇报告的不同版本。</div>
      )}
      {compareError && (
        <div className="cp-error">{compareError}</div>
      )}

      {/* 底部按钮 */}
      <div className="cp-actions">
        <div className="cp-actions-left">
          <button className="cp-btn cp-btn-secondary" onClick={handleClear} disabled={comparing}>清空</button>
          <button className="cp-btn cp-btn-secondary" onClick={onExit} disabled={comparing}>返回</button>
        </div>
        <button className={`cp-btn cp-btn-primary ${comparing ? 'loading' : ''}`} onClick={handleSubmit} disabled={!canCompare}>
          {comparing ? <><span className="cp-btn-spinner" />AI 正在对比两版报告...</> : '开始对比'}
        </button>
      </div>
    </div>
  );
}
