export default function Legend({ filter, setFilter, counts }) {
  const options = [
    { id: 'all',  label: 'All Restrictions', color: null },
    { id: '1',    label: `Stage 1 (${counts.stage1})`, color: '#F5A623' },
    { id: '2',    label: `Stage 2 (${counts.stage2})`, color: '#DC440A' },
  ];

  return (
    <div className="legend">
      <div className="legend-title">Filter</div>
      {options.map(o => (
        <button
          key={o.id}
          onClick={() => setFilter(o.id)}
          className={`legend-btn ${filter === o.id ? 'active' : ''}`}
        >
          {o.color && <span className="legend-dot" style={{ background: o.color }} />}
          {o.label}
        </button>
      ))}
      <div className="legend-divider" />
      <div className="legend-item"><span className="legend-dot" style={{ background: '#F5A623' }} />Stage 1 — Open fires restricted</div>
      <div className="legend-item"><span className="legend-dot" style={{ background: '#DC440A' }} />Stage 2 — All fires banned</div>
    </div>
  );
}
