const SHOP_URL = 'https://www.howlcampfires.com';

export default function InfoPanel({ feature, onClose }) {
  if (!feature) {
    return (
      <div className="info-panel empty">
        <div className="info-hint">Click any marker to see restriction details</div>
      </div>
    );
  }

  const { stage } = feature;

  const stageLabel = {
    1: 'Fire Weather Watch',
    2: 'Red Flag Warning',
    3: 'Extreme Fire Danger',
  }[stage] || `Stage ${stage}`;

  return (
    <div className="info-panel">
      <button className="info-close" onClick={onClose}>×</button>

      <div className={`stage-badge stage-${stage}`}>
        {stageLabel}
      </div>

      <h2 className="info-name">{feature.name}</h2>
      <div className="info-meta">{feature.type} · {feature.state}</div>

      <div className="info-desc">
        {stage === 1 && (
          <>
            <p><strong>A Fire Weather Watch means dangerous fire conditions are developing</strong> — open wood fires and charcoal are typically restricted.</p>
            <p>Certified propane campfires like HOWL are typically still permitted. Always verify with the local agency.</p>
          </>
        )}
        {stage === 2 && (
          <>
            <p><strong>A Red Flag Warning means all fires are banned</strong> — wood, charcoal, and open flame propane fires.</p>
            <p>HOWL campfires use A-Flame® technology and are <strong>UL Certified legal under burn bans</strong> in all 50 states (verify local regs).</p>
          </>
        )}
        {stage === 3 && (
          <>
            <p><strong>Extreme fire danger — all outdoor fires are banned</strong>, including propane devices.</p>
            <p>Even HOWL campfires are not permitted under these conditions. Stay safe and check back when conditions improve.</p>
          </>
        )}
      </div>

      {stage === 2 && (
        <a href={SHOP_URL} target="_blank" rel="noopener noreferrer" className="ban-cta">
          Choose Your Burn Ban Beater →
        </a>
      )}
      {stage === 1 && (
        <a href={SHOP_URL} target="_blank" rel="noopener noreferrer" className="ban-cta stage1-cta">
          Still Want a Fire? Meet HOWL →
        </a>
      )}

      <div className="info-disclaimer">
        Data from National Weather Service. Always verify current restrictions with the local agency before your trip.
      </div>
    </div>
  );
}
