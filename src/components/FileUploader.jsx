import { useState, useRef, useCallback } from 'react';
import './FileUploader.css';

const ALLOWED = ['.docx', '.txt', '.md'];

export default function FileUploader({ onFileLoaded, loading, label, compact }) {
  const [dragOver, setDragOver] = useState(false);
  const [parseError, setParseError] = useState(null);
  const [parsing, setParsing] = useState(false);
  const inputRef = useRef(null);

  const parseFile = useCallback(async (file) => {
    setParseError(null);
    const ext = '.' + file.name.split('.').pop().toLowerCase();

    if (ext === '.doc') {
      setParseError('暂不支持 .doc 格式，请另存为 .docx 后再上传。');
      return;
    }
    if (!ALLOWED.includes(ext)) {
      setParseError(`不支持的文件格式（${ext}），请上传 docx / txt / md 文件。`);
      return;
    }

    setParsing(true);
    try {
      let text = '';

      if (ext === '.txt' || ext === '.md') {
        text = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('文件读取失败'));
          reader.readAsText(file);
        });
      } else if (ext === '.docx') {
        const mammoth = (await import('mammoth')).default;
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        text = result.value;
        if (!text || !text.trim()) {
          throw new Error('文档为空或无法提取正文内容。');
        }
        if (result.messages.length > 0) {
          console.warn('Mammoth warnings:', result.messages);
        }
      }

      if (!text || !text.trim()) {
        throw new Error('文档内容为空，请检查文件后重新上传。');
      }

      const trimmed = text.trim();

      onFileLoaded({
        text: trimmed.length > 12000 ? trimmed.slice(0, 12000) : trimmed,
        truncated: trimmed.length > 12000,
        originalLength: trimmed.length,
        fileName: file.name,
        fileSize: file.size,
        fileType: ext.replace('.', '').toUpperCase(),
        loadedAt: Date.now(),
      });
    } catch (err) {
      if (err.message.includes('文档为空') || err.message.includes('mammoth')) {
        setParseError('Word 解析失败，请复制正文后手动粘贴到文本框中。');
      } else {
        setParseError(err.message || '文件解析失败，请重试。');
      }
    } finally {
      setParsing(false);
    }
  }, [onFileLoaded]);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) parseFile(file);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && !loading) parseFile(file);
  }, [parseFile, loading]);

  return (
    <div className="fu-wrapper">
      {label && <div className="fu-label">{label}</div>}
      <div
        className={`fu-dropzone ${compact ? 'fu-compact' : ''} ${dragOver ? 'fu-dragover' : ''} ${parsing ? 'fu-parsing' : ''}`}
        onClick={() => !loading && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); if (!loading) setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <div className="fu-dropzone-icon">{parsing ? '⏳' : '📁'}</div>
        <div className="fu-dropzone-text">
          {parsing ? '正在解析文件...' : dragOver ? '松开以上传文件' : '点击或拖拽上传文件'}
        </div>
        <div className="fu-dropzone-hint">DOCX / TXT / MD</div>
        <input ref={inputRef} type="file" accept=".docx,.txt,.md" onChange={handleFileSelect} className="fu-hidden-input" disabled={loading} />
      </div>
      {parseError && (
        <div className="fu-error">
          <span className="fu-error-icon">⚠️</span>
          {parseError}
        </div>
      )}
    </div>
  );
}
