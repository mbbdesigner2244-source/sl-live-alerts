import React, { useEffect, useState } from 'react';
import { Gem } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function GoldPawumTool() {
  const { lang } = useApp();
  const [price24kPerGram, setPrice24kPerGram] = useState(43250);
  const [karat, setKarat] = useState(22);
  const [unit, setUnit] = useState('pawum'); // 'pawum' (8g) | 'gram' | 'manchadi' (0.4g)
  const [qty, setQty] = useState(1);

  useEffect(() => {
    fetch(`/api/rates?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const raw = String(d?.gold?.k24_1g || '').replace(/[^\d.]/g, '');
        if (Number(raw) > 5000) setPrice24kPerGram(Number(raw));
      })
      .catch(() => {});
  }, []);

  const grams = unit === 'pawum' ? Number(qty) * 8 : unit === 'manchadi' ? Number(qty) * 0.4 : Number(qty);
  const purity = karat / 24;
  const marketVal = Math.max(0, grams * price24kPerGram * purity);
  const pawnEst = marketVal * 0.78;

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div>
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Gem className="w-5 h-5 text-amber-500" />
          <span>{lang === 'si' ? 'රන් පවුම් & උකස් වටිනාකම් ගණකය' : 'Gold Pawum & Pawn Value Calculator'}</span>
        </h3>
        <p className="text-xs text-muted mt-0.5">1 පවුම (Sovereign) = 8g | Live 24K Rate: Rs. {Math.round(price24kPerGram).toLocaleString()}/g</p>
      </div>

      <div className="grid grid-cols-3 gap-3 text-xs">
        <div className="space-y-1">
          <label className="font-bold text-muted">Karat</label>
          <select value={karat} onChange={(e) => setKarat(Number(e.target.value))} className="w-full bg-surface-elevated border border-border rounded-xl px-2.5 py-2 font-bold text-text">
            {[24, 22, 21, 18].map((k) => <option key={k} value={k}>{k}K</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="font-bold text-muted">Unit</label>
          <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-2.5 py-2 font-bold text-text">
            <option value="pawum">Pawum (8g)</option>
            <option value="gram">Grams (g)</option>
            <option value="manchadi">Manchadi (0.4g)</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="font-bold text-muted">Quantity</label>
          <input type="number" min="0" step="0.25" value={qty} onChange={(e) => setQty(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Weight</div><div className="font-mono text-sm font-extrabold text-text">{grams.toFixed(2)} g ({(grams / 8).toFixed(2)} පවුම්)</div></div>
        <div className="rounded-2xl bg-amber-500/12 border border-amber-500/35 p-3"><div className="text-[10px] font-bold text-amber-600 dark:text-amber-400">Est. Market Value</div><div className="font-mono text-base font-black text-amber-600 dark:text-amber-400">Rs. {Math.round(marketVal).toLocaleString()}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Est. Bank Pawn (~78%)</div><div className="font-mono text-sm font-extrabold text-text">Rs. {Math.round(pawnEst).toLocaleString()}</div></div>
      </div>
    </div>
  );
}
