import './StructureCheck.css';

const STATUS_CONFIG = {
  '已包含': { icon: '✓', bg: '#ecfdf5', color: '#059669', label: '已包含' },
  '缺失': { icon: '✗', bg: '#fef2f2', color: '#dc2626', label: '缺失' },
  '较弱': { icon: '△', bg: '#fffbeb', color: '#d97706', label: '较弱' },
};

export default function StructureCheck({ items }) {
  if (!items || items.length === 0) return <p className="sc-empty">暂无结构识别数据。</p>;

  return (
    <div className="sc-grid">
      {items.map((item, i) => {
        const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG['缺失'];
        return (
          <div key={i} className={`sc-item sc-${item.status === '缺失' ? 'missing' : item.status === '较弱' ? 'weak' : 'ok'}`}>
            <div className="sc-item-header">
              <span className="sc-status-icon" style={{ background: cfg.bg, color: cfg.color }}>{cfg.icon}</span>
              <span className="sc-item-name">{item.item}</span>
              <span className="sc-status-tag" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
            </div>
            {item.comment && <div className="sc-comment">{item.comment}</div>}
          </div>
        );
      })}
    </div>
  );
}
