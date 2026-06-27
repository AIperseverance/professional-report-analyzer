import './TextStats.css';

export function computeStats(text) {
  if (!text || !text.trim()) return null;
  const trimmed = text.trim();
  const chars = trimmed.length;
  const paragraphs = trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const sentences = trimmed.split(/[。！？；\n]/).filter((s) => s.trim().length > 0);
  const hasTitle = /^(题目|标题|报告题目)/m.test(trimmed) || paragraphs.length > 0 && paragraphs[0].length < 100;
  const hasIntro = /(引言|背景|概述|前言|导言|本学期|通过.*学习)/.test(trimmed);
  const hasConclusion = /(总结|总的来说|综上所述|总之|归纳|概括|体会|心得|反思|展望)/.test(trimmed);
  const hasStructure = /(一[、.])|(二[、.])|(三[、.])/.test(trimmed) || paragraphs.length >= 3;
  const oralWords = (trimmed.match(/我觉得|感觉|挺好的|还行|不错|好多|很多|东西|比较|有点|真的|特别/g) || []).length;
  const tooColloquial = oralWords > chars * 0.015;
  const tooShort = chars < 300;

  return { chars, paragraphCount: paragraphs.length, sentenceCount: sentences.length, hasTitle, hasIntro, hasConclusion, hasStructure, oralWordCount: oralWords, tooColloquial, tooShort };
}

export default function TextStats({ text }) {
  const stats = computeStats(text);
  if (!stats) return null;

  return (
    <div className="ts-card">
      <div className="ts-title">文本质量预检</div>
      <div className="ts-grid">
        <div className="ts-num-item"><span className="ts-num">{stats.chars}</span><span className="ts-num-label">字数</span></div>
        <div className="ts-num-item"><span className="ts-num">{stats.paragraphCount}</span><span className="ts-num-label">段落</span></div>
        <div className="ts-num-item"><span className="ts-num">{stats.sentenceCount}</span><span className="ts-num-label">句子</span></div>
        <div className="ts-num-item"><span className="ts-num">{stats.oralWordCount}</span><span className="ts-num-label">口语词</span></div>
      </div>
      <div className="ts-checks">
        <CheckItem ok={stats.hasTitle} label="标题" />
        <CheckItem ok={stats.hasIntro} label="引言/背景" />
        <CheckItem ok={stats.hasConclusion} label="总结/反思" />
        <CheckItem ok={stats.hasStructure} label="分节结构" />
        <CheckItem ok={!stats.tooShort} label="字数充足" />
        <CheckItem ok={!stats.tooColloquial} label="表达正式" />
      </div>
    </div>
  );
}

function CheckItem({ ok, label }) {
  return (
    <span className={`ts-check ${ok ? 'ts-ok' : 'ts-warn'}`}>
      {ok ? '✓' : '!'} {label}
    </span>
  );
}
