// DeepSeek API 客户端
const API_KEY = process.env.DEEPSEEK_API_KEY;
const BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash';

export function isApiKeyConfigured() {
  return API_KEY && API_KEY !== 'your_api_key_here' && API_KEY.length > 10;
}

async function callDeepSeek(systemPrompt, userMessage, temperature = 0.3) {
  const response = await fetch(`${BASE_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}` },
    body: JSON.stringify({ model: MODEL, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userMessage }], temperature, max_tokens: 4096, response_format: { type: 'json_object' } }),
  });
  if (!response.ok) { const et = await response.text(); throw new Error(`DeepSeek API 调用失败 (${response.status}): ${et}`); }
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('DeepSeek API 返回内容为空');
  try { return JSON.parse(content); } catch {
    const m = content.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]);
    throw new Error('无法解析 API 返回的分析结果');
  }
}

export async function analyzeReport(reportText, reportType, focus, systemPrompt) {
  const userMessage = `请分析以下${reportType}，分析重点包括：${focus.join('、')}。\n\n报告内容如下：\n\n${reportText}`;
  return normalizeResult(await callDeepSeek(systemPrompt, userMessage));
}

export async function compareReports(beforeText, afterText, reportType, systemPrompt) {
  const userMessage = `请对比分析以下两份${reportType}。\n\n【修改前版本】\n${beforeText}\n\n【修改后版本】\n${afterText}`;
  const r = await callDeepSeek(systemPrompt, userMessage);
  return { beforeScore: r.beforeScore ?? 0, afterScore: r.afterScore ?? 0, improvementSummary: r.improvementSummary ?? '', improvedAspects: Array.isArray(r.improvedAspects) ? r.improvedAspects : [], remainingProblems: Array.isArray(r.remainingProblems) ? r.remainingProblems : [], teacherComment: r.teacherComment ?? '', nextRevisionAdvice: Array.isArray(r.nextRevisionAdvice) ? r.nextRevisionAdvice : [] };
}

function normalizeResult(result) {
  return {
    overallScore: result.overallScore ?? 0,
    summary: result.summary ?? '',
    dimensionScores: { professionalism: result.dimensionScores?.professionalism ?? 0, structure: result.dimensionScores?.structure ?? 0, logic: result.dimensionScores?.logic ?? 0, language: result.dimensionScores?.language ?? 0, academicNorms: result.dimensionScores?.academicNorms ?? 0, reflection: result.dimensionScores?.reflection ?? 0 },
    strengths: Array.isArray(result.strengths) ? result.strengths : [],
    problems: Array.isArray(result.problems) ? result.problems.map((p) => ({ title: p.title ?? '', detail: p.detail ?? '', example: p.example ?? '', severity: p.severity ?? '中等' })) : [],
    suggestions: Array.isArray(result.suggestions) ? result.suggestions.map((s) => ({ title: s.title ?? '', action: s.action ?? '', expectedEffect: s.expectedEffect ?? '' })) : [],
    structureCheck: Array.isArray(result.structureCheck) ? result.structureCheck.map((s) => ({ item: s.item ?? '', status: s.status ?? '缺失', comment: s.comment ?? '' })) : [],
    paragraphAnalysis: Array.isArray(result.paragraphAnalysis) ? result.paragraphAnalysis.map((p) => ({ index: p.index ?? 0, type: p.type ?? '', summary: p.summary ?? '', problem: p.problem ?? '', suggestion: p.suggestion ?? '' })) : [],
    revisionAssistant: result.revisionAssistant ? { priorityTasks: Array.isArray(result.revisionAssistant.priorityTasks) ? result.revisionAssistant.priorityTasks : [], titleSuggestions: Array.isArray(result.revisionAssistant.titleSuggestions) ? result.revisionAssistant.titleSuggestions : [], abstractDraft: result.revisionAssistant.abstractDraft ?? '', conclusionDraft: result.revisionAssistant.conclusionDraft ?? '' } : { priorityTasks: [], titleSuggestions: [], abstractDraft: '', conclusionDraft: '' },
    rewriteSuggestions: Array.isArray(result.rewriteSuggestions) ? result.rewriteSuggestions.map((r) => ({ original: r.original ?? '', better: r.better ?? '', reason: r.reason ?? '' })) : [],
    improvedVersion: result.improvedVersion ?? '',
    checklist: Array.isArray(result.checklist) ? result.checklist : [],
    teacherView: result.teacherView ?? '',
  };
}
