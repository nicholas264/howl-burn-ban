const SHOP_URL = 'https://howlcampfire.com/collections/all';

export default function InfoPanel({ feature, onClose }) {
  if (!feature) {
    return (
      <div className="info-panel empty">
        <div className="info-hint">Click any marker to see restriction details</div>
      </div>
    );
  }

  const isStage2 = feature.stage === 2;

  return (
    <div className="info-panel">
      <button className="info-close" onClick={onClose}>×</button>

      <div className={`stage-badge stage-${feature.stage}`}>
        Stage {feature.stage} Burn Ban
      </div>

      <h2 className="info-name">{feature.name}</h2>
      <div className="info-meta">{feature.type} · {feature.state}</div>

      <div className="info-desc">
        {isStage2 ? (
          <>
            <p><strong>Stage 2 means all fires are banned</strong> — wood, charcoal, and open flame propane fires.</p>
            <p>HOWL campfires use A-Flame® technology and are <strong>UL Certified legal in Stage 2 Burn Bans</strong> in all 50 states (verify local regs).</p>
          </>
        ) : (
          <>
            <p><strong>Stage 1 means open wood fires are restricted</strong> — campfire rings, fire pits, and charcoal.</p>
            <p>Propane campfires like HOWL may still be permitted. Check local regulations before use.</p>
          </>
        )}
      </div>

      {isStage2 && (
        <a
          href={SHOP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="ban-cta"
        >
          Choose Your Burn Ban Beater →
        </a>
      )}

      <div className="info-disclaimer">
        Always verify current restrictions with the local agency before your trip.
      </div>
    </div>
  );
}
