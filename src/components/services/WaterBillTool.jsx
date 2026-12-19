import React, { useState } from 'react';
import { Droplets } from 'lucide-react';

// NWSDB Sri Lanka Domestic Water Tariff Estimator (Energy Blocks + Fixed Charge + 18% VAT)
function calculateWaterBill(unitsRaw) {
  const u = Math.max(0, Math.round(Number(unitsRaw) || 0));
  const blocks = [
    { limit: 5, rate: 45, fixed: 150 },
    { limit: 10, rate: 60, fixed: 200 },
    { limit: 15, rate: 75, fixed: 300 },
    { limit: 20, rate: 95, fixed: 400 },
    { limit: 25, rate: 120, fixed: 500 },
    { limit: 30, rate: 150, fixed: 600 },
    { limit: 40, rate: 190, fixed: 800 },
    { limit: 50, rate: 230, fixed: 1100 },
    { limit: Infinity, rate: 280, fixed: 1600 },
  ];

  let remaining = u;
  let prev = 0;
  let usage = 0;
  let fixed = blocks[0].fixed;

  for (const b of blocks) {
    if (remaining <= 0) break;
    const span = b.limit === Infinity ? remaining : Math.min(remaining, b.limit - prev);
    usage += span * b.rate;
    fixed = b.fixed;
    remaining -= span;
    prev = b.limit;
  }

  const sub = usage + fixed;
  const vat = sub * 0.18;
  return { units: u, usage, fixed, vat, total: sub + vat };
}

export default function WaterBillTool({ lang }) {
  const [units, setUnits] = useState(18);
  const res = calculateWaterBill(units);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div className="space-y-1">
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Droplets className="w-5 h-5 text-sky-500" />
          <span>
            {lang === 'si'
              ? 'NWSDB ජල බිල්පත් ගණකය'
              : lang === 'ta'
              ? 'NWSDB நீர் கட்டணக் கணிப்பான்'
              : 'NWSDB Water Bill Calculator'}
          </span>
        </h3>
        <p className="text-xs text-muted">
          {lang === 'si'
            ? 'මාසික ජල ඒකක ගණන ඇතුළත් කරන්න (ස්ථාවර ගාස්තුව + 18% VAT ඇතුළත්)'
            : 'Enter monthly domestic water units (includes fixed charge & 18% VAT)'}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-muted">Water Units (m³)</span>
          <input
            type="number"
            min="0"
            max="200"
            value={units}
            onChange={(e) => setUnits(e.target.value)}
            className="w-24 bg-surface-elevated border border-border rounded-xl px-3 py-1.5 text-right font-mono text-sm font-extrabold text-text"
          />
        </div>
        <input
          type="range"
          min="0"
          max="80"
          value={Math.min(80, Number(units) || 0)}
          onChange={(e) => setUnits(e.target.value)}
          className="w-full accent-primary"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-2xl bg-surface-elevated border border-border p-3">
          <div className="text-[10px] text-muted">Usage Charge</div>
          <div className="font-mono text-sm font-extrabold text-text">Rs. {res.usage.toFixed(0)}</div>
        </div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3">
          <div className="text-[10px] text-muted">Fixed Charge</div>
          <div className="font-mono text-sm font-extrabold text-text">Rs. {res.fixed.toFixed(0)}</div>
        </div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3">
          <div className="text-[10px] text-muted">VAT (18%)</div>
          <div className="font-mono text-sm font-extrabold text-text">Rs. {res.vat.toFixed(0)}</div>
        </div>
        <div className="rounded-2xl bg-sky-500/12 border border-sky-500/35 p-3">
          <div className="text-[10px] font-bold text-sky-600 dark:text-sky-400">Total Est.</div>
          <div className="font-mono text-base font-black text-sky-600 dark:text-sky-400">
            Rs. {res.total.toFixed(0)}
          </div>
        </div>
      </div>
    </div>
  );
}
