export default function Legend({ filter, setFilter, counts }) {
  const options = [
    { id: 'all', label: 'All Active', color: null },
    { id: '1',   label: `Fire Weather Watch (${counts.stage1})`, color: '#F5C518' },
    { id: '2',   label: `Red Flag Warning (${counts.stage2})`, color: '#DC440A' },
    { id: '3',   label: `Extreme Danger (${counts.stage3})`, color: '#8B0000' },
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
      <div className="legend-item"><span className="legend-dot" style={{ background: '#F5C518' }} />Watch — Open fires restricted</div>
      <div className="legend-item"><span className="legend-dot" style={{ background: '#DC440A' }} />Warning — All fires banned</div>
      <div className="legend-item"><span className="legend-dot" style={{ background: '#8B0000' }} />Extreme — Incl. propane banned</div>
    </div>
  );
}
