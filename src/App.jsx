import { useState, useEffect } from 'react';
import BurnBanMap from './components/BurnBanMap';
import InfoPanel from './components/InfoPanel';
import Header from './components/Header';
import Legend from './components/Legend';
import './styles.css';

export default function App() {
  const [restrictions, setRestrictions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    fetch('/api/restrictions', { signal: controller.signal })
      .then(r => r.json())
      .then(data => {
        setRestrictions(data.features || []);
        setLastUpdated(data.lastUpdated);
      })
      .catch(() => setRestrictions([]))
      .finally(() => { clearTimeout(timer); setLoading(false); });
  }, []);

  const filtered = restrictions.filter(r =>
    filter === 'all' || String(r.stage) === filter
  );

  const counts = {
    stage1: restrictions.filter(r => r.stage === 1).length,
    stage2: restrictions.filter(r => r.stage === 2).length,
    stage3: restrictions.filter(r => r.stage === 3).length,
  };

  return (
    <div className="app">
      <Header lastUpdated={lastUpdated} />
      <div className="main">
        <div className="map-wrap">
          {loading ? (
            <div className="loading">Loading burn ban data…</div>
          ) : (
            <BurnBanMap features={filtered} selected={selected} onSelect={setSelected} filterKey={filter} />
          )}
          <Legend filter={filter} setFilter={setFilter} counts={counts} />
        </div>
        <InfoPanel feature={selected} onClose={() => setSelected(null)} />
      </div>
    </div>
  );
}
