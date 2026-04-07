export default function Header({ lastUpdated }) {
  const updated = lastUpdated
    ? new Date(lastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <header className="header">
      <div className="header-left">
        <img
          src="https://www.howlcampfires.com/cdn/shop/files/HowlCampfires_Primary_UnStacked-blue-orng.png?v=1653057036&width=2917"
          alt="HOWL Campfires"
          style={{ height: 28, width: 'auto', display: 'block' }}
        />
        <div className="header-sub">Live NWS fire weather alerts · updated daily</div>
      </div>
      <div className="header-right">
        {updated && <div className="updated">Updated {updated}</div>}
        <a
          href="https://howlcampfire.com"
          target="_blank"
          rel="noopener noreferrer"
          className="header-cta"
        >
          Shop HOWL →
        </a>
      </div>
    </header>
  );
}
