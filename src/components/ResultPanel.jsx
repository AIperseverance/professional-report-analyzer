import { useState } from 'react';
import ScoreOverview from './ScoreOverview';
import DimensionScores from './DimensionScores';
import ProblemList from './ProblemList';
import SuggestionList from './SuggestionList';
import ImprovedVersion from './ImprovedVersion';
import TeacherView from './TeacherView';
import StructureCheck from './StructureCheck';
import ParagraphAnalyzer from './ParagraphAnalyzer';
import RevisionAssistant from './RevisionAssistant';
import './ResultPanel.css';

const TABS = [
  { key: 'overview', label: '总览', sub: '综合结果', icon: '📊' },
  { key: 'dimensions', label: '维度评分', sub: '六项评分', icon: '📈' },
  { key: 'structure', label: '结构识别', sub: '报告框架', icon: '🏗️' },
  { key: 'paragraphs', label: '段落分析', sub: '逐段诊断', icon: '📝' },
  { key: 'problems', label: '问题诊断', sub: '发现问题', icon: '🔍' },
  { key: 'suggestions', label: '修改建议', sub: '改进方向', icon: '💡' },
  { key: 'revision', label: '修改助手', sub: '辅助改稿', icon: '🔧' },
  { key: 'improved', label: '优化示例', sub: '示范文本', icon: '✨' },
  { key: 'teacher', label: '教师视角', sub: '批改意见', icon: '👨‍🏫' },
];

export default function ResultPanel({ result }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [copied, setCopied] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleCopyAll = async () => {
    const text = buildCopyText(result);
    try { await navigator.clipboard.writeText(text); } catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const doExportMD = () => {
    const blob = new Blob([buildMarkdown(result)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = '报告分析结果.md'; a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const doExportTxt = () => {
    const blob = new Blob([buildCopyText(result)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = '报告分析结果.txt'; a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const doExportSuggestions = () => {
    const blob = new Blob([buildSuggestionsMD(result)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = '优化建议.md'; a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handlePrint = () => window.print();

  return (
    <div className="result-panel">
      {/* 顶部操作栏 */}
      <div className="rp-topbar">
        <h3>分析结果</h3>
        <div className="rp-topbar-actions">
          {result.mockMode && <span className="rp-demo-badge">演示模式</span>}
          <button className="rp-btn rp-btn-primary" onClick={handleCopyAll}>
            {copied ? '✓ 已复制' : '📋 复制结果'}
          </button>
          <div className="rp-export-wrap">
            <button className="rp-btn rp-btn-secondary" onClick={() => setShowExportMenu(!showExportMenu)}>
              📥 导出
            </button>
            {showExportMenu && (
              <div className="rp-export-menu">
                <button onClick={doExportMD}>导出 Markdown (.md)</button>
                <button onClick={doExportTxt}>导出文本 (.txt)</button>
                <button onClick={doExportSuggestions}>导出优化建议 (.md)</button>
              </div>
            )}
          </div>
          <button className="rp-btn rp-btn-secondary" onClick={handlePrint}>🖨️ 打印</button>
        </div>
      </div>

      {/* Tab 导航 — 网格按钮卡片 */}
      <div className="rp-tabs-section">
        <div className="rp-tabs-hint">选择下方模块查看详细分析</div>
        <div className="rp-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`rp-tab ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              <span className="rp-tab-icon">{t.icon}</span>
              <span className="rp-tab-label">{t.label}</span>
              <span className="rp-tab-sub">{t.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 内容区 */}
      <div className="rp-content">
        {activeTab === 'overview' && <ScoreOverview result={result} />}
        {activeTab === 'dimensions' && <DimensionScores scores={result.dimensionScores} />}
        {activeTab === 'structure' && <StructureCheck items={result.structureCheck} />}
        {activeTab === 'paragraphs' && <ParagraphAnalyzer paragraphs={result.paragraphAnalysis} />}
        {activeTab === 'problems' && <ProblemList problems={result.problems} />}
        {activeTab === 'suggestions' && <SuggestionList suggestions={result.suggestions} />}
        {activeTab === 'revision' && <RevisionAssistant data={result.revisionAssistant} />}
        {activeTab === 'improved' && <ImprovedVersion text={result.improvedVersion} rewriteSuggestions={result.rewriteSuggestions} />}
        {activeTab === 'teacher' && <TeacherView teacherView={result.teacherView} checklist={result.checklist} />}
      </div>
    </div>
  );
}

const DIM_LABELS = { professionalism: '专业性', structure: '结构完整度', logic: '逻辑严密性', language: '语言表达', academicNorms: '学术规范', reflection: '反思深度' };

function buildCopyText(result) {
  const mode = result.mockMode ? '【演示模式】' : '';
  let t = `专业报告智能分析结果 ${mode}\n${'='.repeat(40)}\n\n综合评分：${result.overallScore}/100\n\n${result.summary}\n\n各维度评分：\n`;
  Object.entries(result.dimensionScores).forEach(([k, v]) => { t += `  ${DIM_LABELS[k] || k}：${v}/100\n`; });
  if (result.structureCheck && result.structureCheck.length > 0) { t += '\n结构检查：\n'; result.structureCheck.forEach((s) => { t += `  [${s.status}] ${s.item}${s.comment ? ' - ' + s.comment : ''}\n`; }); }
  t += `\n优点：\n${result.strengths.map((s) => `  - ${s}`).join('\n')}\n`;
  t += `\n问题：\n${result.problems.map((p) => `  - ${p.title} [${p.severity}]：${p.detail}`).join('\n')}\n`;
  t += `\n建议：\n${result.suggestions.map((s) => `  - ${s.title}：${s.action}`).join('\n')}\n`;
  if (result.revisionAssistant?.priorityTasks?.length) t += `\n优先修改：\n${result.revisionAssistant.priorityTasks.map((p) => `  - ${p}`).join('\n')}\n`;
  if (result.teacherView) t += `\n教师评价：${result.teacherView}\n`;
  return t;
}

function buildMarkdown(result) {
  const mode = result.mockMode ? '（演示模式）' : '';
  let md = `# 专业报告智能分析结果${mode}\n\n## 综合评分：**${result.overallScore}/100**\n\n> ${result.summary}\n\n## 各维度评分\n\n| 维度 | 评分 |\n|------|------|\n`;
  Object.entries(result.dimensionScores).forEach(([k, v]) => { md += `| ${DIM_LABELS[k] || k} | ${v}/100 |\n`; });
  if (result.structureCheck && result.structureCheck.length > 0) { md += '\n## 结构检查\n\n| 项目 | 状态 | 说明 |\n|------|------|------|\n'; result.structureCheck.forEach((s) => { md += `| ${s.item} | ${s.status} | ${s.comment || '-'} |\n`; }); }
  if (result.paragraphAnalysis && result.paragraphAnalysis.length > 0) { md += '\n## 段落分析\n\n'; result.paragraphAnalysis.forEach((p) => { md += `**段落${p.index}** [${p.type}]：${p.summary}\n- 问题：${p.problem || '无'}\n- 建议：${p.suggestion || '无'}\n\n`; }); }
  md += `\n## 优点\n\n${result.strengths.map((s) => `- ${s}`).join('\n')}\n`;
  md += `\n## 问题诊断\n\n${result.problems.map((p) => `- **${p.title}** [${p.severity}]：${p.detail}${p.example ? `\n  > ${p.example}` : ''}`).join('\n\n')}\n`;
  md += `\n## 修改建议\n\n${result.suggestions.map((s, i) => `${i + 1}. **${s.title}**：${s.action}${s.expectedEffect ? `\n   > 预期效果：${s.expectedEffect}` : ''}`).join('\n\n')}\n`;
  if (result.revisionAssistant?.titleSuggestions?.length) md += `\n## 推荐标题\n\n${result.revisionAssistant.titleSuggestions.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n`;
  if (result.revisionAssistant?.abstractDraft) md += `\n## 摘要草稿\n\n${result.revisionAssistant.abstractDraft}\n`;
  if (result.revisionAssistant?.conclusionDraft) md += `\n## 结尾优化\n\n${result.revisionAssistant.conclusionDraft}\n`;
  if (result.rewriteSuggestions && result.rewriteSuggestions.length > 0) { md += '\n## 可替换表达\n\n| 原文 | 优化后 | 理由 |\n|------|--------|------|\n'; result.rewriteSuggestions.forEach((r) => { md += `| ${r.original} | ${r.better} | ${r.reason} |\n`; }); }
  if (result.improvedVersion) md += `\n## AI 优化示例\n\n\`\`\`\n${result.improvedVersion}\n\`\`\`\n`;
  if (result.teacherView) md += `\n## 教师视角\n\n> ${result.teacherView}\n`;
  md += `\n---\n*本分析由专业报告智能分析助手生成，基于 DeepSeek API*\n`;
  return md;
}

function buildSuggestionsMD(result) {
  let md = `# 修改优化建议\n\n`;
  if (result.revisionAssistant?.priorityTasks?.length) { md += `## 优先修改\n\n${result.revisionAssistant.priorityTasks.map((p) => `- [ ] ${p}`).join('\n')}\n\n`; }
  md += `## 修改建议\n\n${result.suggestions.map((s, i) => `${i + 1}. **${s.title}**\n   ${s.action}\n   > 预期效果：${s.expectedEffect}`).join('\n\n')}\n`;
  if (result.rewriteSuggestions?.length) { md += `\n## 可替换表达\n\n${result.rewriteSuggestions.map((r) => `- **原文**：${r.original}\n  **优化**：${r.better}\n  *理由*：${r.reason}`).join('\n\n')}\n`; }
  if (result.revisionAssistant?.abstractDraft) md += `\n## 摘要草稿\n\n${result.revisionAssistant.abstractDraft}\n`;
  if (result.revisionAssistant?.conclusionDraft) md += `\n## 结尾优化\n\n${result.revisionAssistant.conclusionDraft}\n`;
  return md;
}
