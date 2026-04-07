const SHOP_URL = 'https://howlcampfire.com/collections/all';

export default function InfoPanel({ feature, onClose }) {
  if (!feature) {
    return (
      <div className="info-panel empty">
        <div className="info-hint">Click any marker to see restriction details</div>
      </div>
    );
  }

  const { stage } = feature;

  return (
    <div className="info-panel">
      <button className="info-close" onClick={onClose}>×</button>

      <div className={`stage-badge stage-${stage}`}>
        Stage {stage} Burn Ban
      </div>

      <h2 className="info-name">{feature.name}</h2>
      <div className="info-meta">{feature.type} · {feature.state}</div>

      <div className="info-desc">
        {stage === 1 && (
          <>
            <p><strong>Stage 1 means open wood fires are restricted</strong> — campfire rings, fire pits, and charcoal.</p>
            <p>Certified propane campfires like HOWL are typically still permitted. Always verify with the local agency.</p>
          </>
        )}
        {stage === 2 && (
          <>
            <p><strong>Stage 2 means all fires are banned</strong> — wood, charcoal, and open flame propane fires.</p>
            <p>HOWL campfires use A-Flame® technology and are <strong>UL Certified legal in Stage 2 Burn Bans</strong> in all 50 states (verify local regs).</p>
          </>
        )}
        {stage === 3 && (
          <>
            <p><strong>Stage 3 is the most extreme restriction</strong> — all outdoor fires are banned, including propane devices.</p>
            <p>Even HOWL campfires are not permitted under Stage 3 conditions. Stay safe and check back when conditions improve.</p>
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
        Always verify current restrictions with the local agency before your trip.
      </div>
    </div>
  );
}
