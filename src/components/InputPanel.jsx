import { useState } from 'react';
import SampleSelector from './SampleSelector';
import FileUploader from './FileUploader';
import DocumentInfo from './DocumentInfo';
import TextStats, { computeStats } from './TextStats';
import './InputPanel.css';

const REPORT_TYPES = ['专业导论报告', '课程学习报告', '实验报告', '调研报告', '文献综述', '其他'];
const FOCUS_OPTIONS = [
  { value: '专业性', label: '专业性' }, { value: '逻辑结构', label: '逻辑结构' }, { value: '语言表达', label: '语言表达' },
  { value: '学术规范', label: '学术规范' }, { value: '创新性', label: '创新性' }, { value: '可读性', label: '可读性' },
];
const ANALYSIS_MODES = [
  { value: '快速诊断', label: '快速诊断', desc: '简洁评分+主要问题' },
  { value: '深度分析', label: '深度分析', desc: '完整维度评分+问题+建议+优化示例' },
  { value: '教师视角', label: '教师视角', desc: '模拟老师批改意见' },
  { value: '修改优化', label: '修改优化', desc: '重点给出可执行的修改方案' },
];

const AUTO_DETECT_RULES = [
  { pattern: /实验目的|实验步骤|实验结果|实验环境|实验名称/, type: '实验报告' },
  { pattern: /调研对象|调研方法|问卷调查|访谈|受访者/, type: '调研报告' },
  { pattern: /文献|研究现状|综述|研究进展|研究空白/, type: '文献综述' },
  { pattern: /学习心得|课程学习|本学期|导论课|课程报告/, type: '课程学习报告' },
  { pattern: /专业导论|专业认知|专业认识|导论课程/, type: '专业导论报告' },
];

function autoDetectType(text) {
  if (!text || !text.trim()) return null;
  for (const rule of AUTO_DETECT_RULES) {
    if (rule.pattern.test(text)) return rule.type;
  }
  return null;
}

export default function InputPanel({ onAnalyze, loading, onCompareClick }) {
  const [inputMode, setInputMode] = useState('manual');
  const [text, setText] = useState('');
  const [reportType, setReportType] = useState('专业导论报告');
  const [focus, setFocus] = useState(['专业性', '逻辑结构', '语言表达']);
  const [analysisMode, setAnalysisMode] = useState('深度分析');
  const [docInfo, setDocInfo] = useState(null);
  const [autoDetected, setAutoDetected] = useState(null);

  const charCount = text.length;
  const canSubmit = charCount >= 100 && !loading;
  const stats = computeStats(text);

  const handleFocusToggle = (val) => { setFocus((p) => (p.includes(val) ? p.filter((f) => f !== val) : [...p, val])); };

  const handleSampleSelect = (sampleText, sampleType) => {
    setText(sampleText);
    if (REPORT_TYPES.includes(sampleType)) setReportType(sampleType);
    setDocInfo(null); setAutoDetected(null);
  };

  const handleClearAll = () => { setText(''); setDocInfo(null); setAutoDetected(null); };
  const handleClearFile = () => { setDocInfo(null); };

  const handleFileLoaded = (info) => {
    setText(info.text); setDocInfo(info);
    const detected = autoDetectType(info.text);
    setAutoDetected(detected);
    if (detected) setReportType(detected);
  };

  const handleAutoDetect = () => {
    const detected = autoDetectType(text);
    if (detected) { setAutoDetected(detected); setReportType(detected); }
    else setAutoDetected('unable');
  };

  const handleSubmit = () => { if (!canSubmit) return; onAnalyze(text.trim(), reportType, focus, analysisMode); };

  return (
    <div className="input-panel">
      <div className="ip-mode-toggle">
        <button className={`ip-mode-toggle-btn ${inputMode === 'manual' ? 'active' : ''}`} onClick={() => setInputMode('manual')} disabled={loading}>手动输入</button>
        <button className={`ip-mode-toggle-btn ${inputMode === 'file' ? 'active' : ''}`} onClick={() => setInputMode('file')} disabled={loading}>文件导入</button>
      </div>

      {inputMode === 'file' && <FileUploader onFileLoaded={handleFileLoaded} loading={loading} />}

      <DocumentInfo docInfo={docInfo} onClearFile={handleClearFile} />

      <div className="ip-section">
        <div className="ip-section-header">
          <h3>报告内容</h3>
          <SampleSelector onSelect={handleSampleSelect} disabled={loading} />
        </div>
        <textarea className="ip-textarea" value={text} onChange={(e) => setText(e.target.value)}
          placeholder="粘贴你的课程学习报告、专业导论报告或实验报告，系统将从专业性、结构完整度、逻辑表达、学术规范和修改建议等维度进行智能分析。" />
        <div className="ip-textarea-footer">
          <div className="ip-footer-left">
            <button className="ip-auto-detect-btn" onClick={handleAutoDetect} disabled={loading || !text.trim()}>自动识别类型</button>
            {autoDetected === 'unable' && <span className="ip-auto-fail">未能识别</span>}
            {autoDetected && autoDetected !== 'unable' && <span className="ip-auto-success">已识别：{autoDetected}</span>}
          </div>
          <span className={`ip-char-count ${charCount < 100 && charCount > 0 ? 'warn' : ''} ${charCount > 8000 ? 'err' : ''}`}>
            {charCount === 0 ? '建议输入 500—3000 字' : charCount < 100 ? `${charCount} 字（至少 100 字）` : `${charCount} 字`}
          </span>
        </div>
      </div>

      {stats && <TextStats text={text} />}

      <div className="ip-section">
        <label className="ip-label">报告类型</label>
        <div className="ip-chips">{REPORT_TYPES.map((t) => (<button key={t} className={`ip-chip ${reportType === t ? 'active' : ''}`} onClick={() => setReportType(t)} disabled={loading}>{t}</button>))}</div>
      </div>

      <div className="ip-section">
        <label className="ip-label">分析重点</label>
        <div className="ip-focus-grid">{FOCUS_OPTIONS.map((opt) => (<label key={opt.value} className={`ip-focus-item ${focus.includes(opt.value) ? 'checked' : ''}`}><input type="checkbox" checked={focus.includes(opt.value)} onChange={() => handleFocusToggle(opt.value)} />{opt.label}</label>))}</div>
      </div>

      <div className="ip-section">
        <label className="ip-label">分析模式</label>
        <div className="ip-mode-grid">{ANALYSIS_MODES.map((m) => (<button key={m.value} className={`ip-mode-card ${analysisMode === m.value ? 'active' : ''}`} onClick={() => setAnalysisMode(m.value)} disabled={loading}><span className="ip-mode-name">{m.label}</span><span className="ip-mode-desc">{m.desc}</span></button>))}</div>
      </div>

      <div className="ip-actions">
        <button className="ip-btn ip-btn-secondary" onClick={handleClearAll} disabled={loading}>清空</button>
        <button className="ip-btn ip-btn-outline" onClick={onCompareClick} disabled={loading}>对比分析</button>
        <button className={`ip-btn ip-btn-primary ${loading ? 'loading' : ''}`} onClick={handleSubmit} disabled={!canSubmit}>
          {loading ? <><span className="ip-btn-spinner" />分析中...</> : '开始分析'}
        </button>
      </div>
    </div>
  );
}
