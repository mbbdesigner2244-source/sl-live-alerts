import React, { useEffect, useState } from 'react';
import { Fuel } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function FuelTripTool() {
  const { lang } = useApp();
  const [fuelList, setFuelList] = useState([
    { id: 'p92', name: 'Petrol 92', priceNum: 394 },
    { id: 'p95', name: 'Petrol 95', priceNum: 490 },
    { id: 'ad', name: 'Auto Diesel', priceNum: 397 },
    { id: 'sd', name: 'Super Diesel', priceNum: 543 },
  ]);
  const [fuelId, setFuelId] = useState('p92');
  const [km, setKm] = useState(120);
  const [kmPerL, setKmPerL] = useState(14);
  const [roundTrip, setRoundTrip] = useState(true);
  const [people, setPeople] = useState(1);

  useEffect(() => {
    fetch(`/api/rates?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.fuel) && d.fuel.length > 0) {
          setFuelList(d.fuel.filter((x) => x.id !== 'ker').map((x) => ({ id: x.id, name: x.name?.en || x.id, priceNum: Number(x.priceNum) || 394 })));
        }
      })
      .catch(() => {});
  }, []);

  const selected = fuelList.find((x) => x.id === fuelId) || fuelList[0];
  const totalKm = Math.max(0, Number(km) || 0) * (roundTrip ? 2 : 1);
  const liters = totalKm / Math.max(1, Number(kmPerL) || 1);
  const cost = liters * selected.priceNum;
  const perPerson = cost / Math.max(1, Number(people) || 1);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div>
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Fuel className="w-5 h-5 text-rose-500" />
          <span>{lang === 'si' ? 'ගමන් ඉන්ධන වියදම් ගණකය (Live Fuel Price)' : 'Fuel Trip Cost Calculator (Live Sync)'}</span>
        </h3>
        <p className="text-xs text-muted mt-0.5">Auto-synced with live /api/rates CEYPETCO prices</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="space-y-1"><label className="font-bold text-muted">Distance (km)</label><input type="number" min="1" value={km} onChange={(e) => setKm(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" /></div>
        <div className="space-y-1"><label className="font-bold text-muted">Efficiency (km/L)</label><input type="number" min="1" step="0.5" value={kmPerL} onChange={(e) => setKmPerL(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" /></div>
        <div className="space-y-1">
          <label className="font-bold text-muted">Fuel Type</label>
          <select value={fuelId} onChange={(e) => setFuelId(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-2.5 py-2 font-bold text-text">
            {fuelList.map((f) => <option key={f.id} value={f.id}>{f.name} (Rs. {f.priceNum})</option>)}
          </select>
        </div>
        <div className="space-y-1"><label className="font-bold text-muted">Split (People)</label><input type="number" min="1" max="50" value={people} onChange={(e) => setPeople(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" /></div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs font-bold text-text cursor-pointer">
        <input type="checkbox" checked={roundTrip} onChange={(e) => setRoundTrip(e.target.checked)} className="w-4 h-4 accent-rose-500" />
        <span>{lang === 'si' ? 'යාම / ඊම දෙකටම (Round Trip ×2)' : 'Round Trip (×2)'}</span>
      </label>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Total Fuel</div><div className="font-mono text-sm font-extrabold text-text">{liters.toFixed(2)} L</div></div>
        <div className="rounded-2xl bg-rose-500/12 border border-rose-500/35 p-3"><div className="text-[10px] font-bold text-rose-500">Total Cost</div><div className="font-mono text-base font-black text-rose-500">Rs. {Math.round(cost).toLocaleString()}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Per Person</div><div className="font-mono text-sm font-extrabold text-text">Rs. {Math.round(perPerson).toLocaleString()}</div></div>
      </div>
    </div>
  );
}
