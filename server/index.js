import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env') });

const { getPromptByMode, COMPARE_PROMPT } = await import('./prompts.js');
const { analyzeReport, compareReports, isApiKeyConfigured } = await import('./deepseekClient.js');
const { MOCK_RESULT, MOCK_COMPARE_RESULT } = await import('./mockData.js');

const app = express();
const PORT = process.env.PORT || process.env.SERVER_PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '100kb' }));

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    mockMode: !isApiKeyConfigured(),
    model: process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash',
    production: PROD,
  });
});

// 报告分析
app.post('/api/analyze', async (req, res) => {
  try {
    const { reportText, reportType, focus, analysisMode } = req.body;

    if (!reportText || typeof reportText !== 'string') {
      return res.status(400).json({ error: '报告文本不能为空', message: '请输入需要分析的专业报告内容。' });
    }

    const trimmedText = reportText.trim();

    if (trimmedText.length < 100) {
      return res.status(400).json({
        error: '报告文本过短',
        message: `当前文本仅 ${trimmedText.length} 字，请至少输入 100 字以上的报告内容。`,
        currentLength: trimmedText.length,
      });
    }

    if (trimmedText.length > 8000) {
      return res.status(400).json({
        error: '报告文本过长',
        message: `当前文本 ${trimmedText.length} 字，超过 8000 字限制。请精简内容或分段分析。`,
        currentLength: trimmedText.length,
      });
    }

    const reportTypeName = reportType || '专业报告';
    const focusAreas = focus && focus.length > 0 ? focus : ['专业性', '逻辑结构', '语言表达'];
    const mode = analysisMode || '深度分析';
    const systemPrompt = getPromptByMode(mode);

    if (isApiKeyConfigured()) {
      console.log(`[分析] 类型: ${reportTypeName} | 模式: ${mode} | 字数: ${trimmedText.length}`);
      const result = await analyzeReport(trimmedText, reportTypeName, focusAreas, systemPrompt);
      console.log(`[分析完成] 总分: ${result.overallScore}`);
      return res.json({ ...result, mockMode: false });
    }

    console.log(`[演示] 类型: ${reportTypeName} | 模式: ${mode} | 字数: ${trimmedText.length}`);
    await new Promise((r) => setTimeout(r, 1200));
    return res.json({ ...MOCK_RESULT, mockMode: true });
  } catch (error) {
    console.error('[分析错误]', error.message);
    return res.status(500).json({ error: '分析失败', message: error.message });
  }
});

// 对比分析
app.post('/api/compare', async (req, res) => {
  try {
    const { beforeText, afterText, reportType } = req.body;

    if (!beforeText || typeof beforeText !== 'string' || !beforeText.trim()) {
      return res.status(400).json({ error: '请提供修改前的报告文本。' });
    }
    if (!afterText || typeof afterText !== 'string' || !afterText.trim()) {
      return res.status(400).json({ error: '请提供修改后的报告文本。' });
    }

    const beforeTrimmed = beforeText.trim();
    const afterTrimmed = afterText.trim();

    if (beforeTrimmed.length < 100) {
      return res.status(400).json({ error: '修改前文本过短', message: `修改前文本仅 ${beforeTrimmed.length} 字，请至少输入 100 字以上内容。`, currentLength: beforeTrimmed.length });
    }
    if (afterTrimmed.length < 100) {
      return res.status(400).json({ error: '修改后文本过短', message: `修改后文本仅 ${afterTrimmed.length} 字，请至少输入 100 字以上内容。`, currentLength: afterTrimmed.length });
    }
    if (beforeTrimmed.length > 8000 || afterTrimmed.length > 8000) {
      return res.status(400).json({ error: '文本过长', message: '单篇文本请控制在 8000 字以内，请精简后再对比。' });
    }

    if (isApiKeyConfigured()) {
      console.log(`[对比] 类型: ${reportType || '报告'} | 修改前: ${beforeTrimmed.length}字 | 修改后: ${afterTrimmed.length}字`);
      const result = await compareReports(beforeTrimmed, afterTrimmed, reportType || '报告', COMPARE_PROMPT);
      console.log(`[对比完成] 修改前: ${result.beforeScore} → 修改后: ${result.afterScore}`);
      return res.json({ ...result, mockMode: false });
    }

    console.log(`[对比演示]`);
    await new Promise((r) => setTimeout(r, 1200));
    return res.json({ ...MOCK_COMPARE_RESULT, mockMode: true });
  } catch (error) {
    console.error('[对比错误]', error.message);
    return res.status(500).json({ error: '对比分析失败', message: error.message });
  }
});

// ========== 生产环境：托管前端静态资源 ==========
const distPath = join(__dirname, '..', 'dist');
const PROD = existsSync(distPath);
if (PROD) {
  const distDir = join(__dirname, '..', 'dist');

  // 静态文件（CSS、JS、图片等）
  app.use(express.static(distDir, {
    maxAge: '1d',
    setHeaders: (res, path) => {
      if (path.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    },
  }));

  // SPA fallback：非 API 请求全部返回 index.html
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) return; // 不会到这里但兜底
    res.sendFile(join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  const mode = isApiKeyConfigured()
    ? `🟢 API 模式 (${process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash'})`
    : '🟡 演示模式';
  console.log(`\n📊 专业报告智能分析助手`);
  console.log(`   访问地址: http://localhost:${PORT}`);
  console.log(`   API:      /api/analyze & /api/compare`);
  console.log(`   模式:     ${mode}`);
  console.log(`   环境:     ${PROD ? '🏭 生产 (托管 dist/)' : '🔧 开发 (Vite 代理)'}`);
  console.log('');
});
