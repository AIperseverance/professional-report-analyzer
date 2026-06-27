import { useState, useRef, useCallback } from 'react';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import ComparePanel from './components/ComparePanel';
import ResultPanel from './components/ResultPanel';
import CompareResult from './components/CompareResult';
import EmptyState from './components/EmptyState';
import HistoryPanel, { saveHistory } from './components/HistoryPanel';
import './App.css';

export default function App() {
  const [result, setResult] = useState(null);
  const [compareResult, setCompareResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState(null);
  const [mockMode, setMockMode] = useState(false);
  const [historyKey, setHistoryKey] = useState(0);
  const [compareMode, setCompareMode] = useState(false);
  const resultRef = useRef(null);

  const handleAnalyze = useCallback(async (reportText, reportType, focus, analysisMode) => {
    setLoading(true); setError(null); setResult(null); setCompareResult(null);
    try {
      const response = await fetch('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reportText, reportType, focus, analysisMode }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || '分析请求失败');
      setResult(data); setMockMode(data.mockMode || false);
      saveHistory({ reportType, analysisMode, preview: reportText.slice(0, 80), overallScore: data.overallScore, inputText: reportText, focus, result: data });
      setHistoryKey((k) => k + 1);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
    } catch (err) { setError(err.message || '网络请求失败'); }
    finally { setLoading(false); }
  }, []);

  const handleCompare = useCallback(async (beforeText, afterText, reportType) => {
    setComparing(true); setError(null); setCompareResult(null);
    try {
      const response = await fetch('/api/compare', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ beforeText, afterText, reportType }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || '对比请求失败');
      setCompareResult(data);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
    } catch (err) { setError(err.message || '对比请求失败'); }
    finally { setComparing(false); }
  }, []);

  const handleRestoreHistory = useCallback((entry) => {
    if (entry.result) { setResult(entry.result); setMockMode(entry.result.mockMode || false); setError(null); }
  }, []);

  const handleEnterCompare = useCallback(() => {
    setCompareMode(true);
    setResult(null);
    setCompareResult(null);
    setError(null);
  }, []);

  const handleExitCompare = useCallback(() => {
    setCompareMode(false);
    setCompareResult(null);
    setError(null);
  }, []);

  return (
    <div className="app">
      <Header mockMode={mockMode} />

      {compareMode ? (
        /* ===== 对比分析模式：全宽布局 ===== */
        <div className="compare-layout">
          <ComparePanel
            onCompare={handleCompare}
            comparing={comparing}
            onExit={handleExitCompare}
          />
          <div ref={resultRef}>
            {comparing && (
              <div className="loading-container"><div className="loading-spinner" /><p className="loading-text">AI 正在对比两版报告...</p><p className="loading-sub">比较修改前后的差异，评估改进效果</p></div>
            )}
            {!comparing && error && (
              <div className="error-container"><span className="error-icon">⚠️</span><h3>出了点问题</h3><p>{error}</p></div>
            )}
            {!comparing && !error && compareResult && <CompareResult result={compareResult} />}
            {!comparing && !error && !compareResult && <EmptyState />}
          </div>
        </div>
      ) : (
        /* ===== 正常分析模式：左右分栏 ===== */
        <div className="main-layout">
          <div className="left-panel">
            <InputPanel
              onAnalyze={handleAnalyze}
              loading={loading}
              onCompareClick={handleEnterCompare}
            />
            <HistoryPanel onRestore={handleRestoreHistory} refreshKey={historyKey} />
          </div>
          <div className="right-panel" ref={resultRef}>
            {loading && <div className="loading-container"><div className="loading-spinner" /><p className="loading-text">AI 正在分析中...</p><p className="loading-sub">从多个维度进行评估</p></div>}
            {error && <div className="error-container"><span className="error-icon">⚠️</span><h3>出了点问题</h3><p>{error}</p></div>}
            {!loading && !error && result && <ResultPanel result={result} />}
            {!loading && !error && !result && <EmptyState />}
          </div>
        </div>
      )}
    </div>
  );
}
