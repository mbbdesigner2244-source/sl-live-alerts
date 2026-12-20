import React, { useState } from 'react';
import { IdCard, ShieldCheck } from 'lucide-react';
import { decodeSlNic } from '../../utils/slCalculators';

export default function NicDecoderTool() {
  const [nic, setNic] = useState('951234567V');
  const res = decodeSlNic(nic);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-text flex items-center gap-2">
            <IdCard className="w-5 h-5 text-sky-500" />
            <span>SL NIC Decoder (පැරණි & නව හැඳුනුම්පත් සෙවුම)</span>
          </h3>
          <p className="text-xs text-muted mt-0.5">Supports Old (9 digits + V/X) and New (12-digit) Sri Lankan NICs</p>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" /> 100% Browser-Only Private
        </span>
      </div>

      <input
        type="text"
        value={nic}
        onChange={(e) => setNic(e.target.value)}
        placeholder="e.g. 951234567V or 200612304567"
        className="w-full bg-surface-elevated border border-border rounded-2xl px-4 py-3 font-mono text-base font-black text-text focus:outline-none focus:border-primary"
      />

      {res ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Birthday</div><div className="font-mono text-sm font-black text-text">{res.birthday}</div><div className="text-[10px] text-muted">{res.weekday}</div></div>
          <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Gender</div><div className="text-sm font-black text-primary">{res.gender}</div></div>
          <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Age</div><div className="font-mono text-sm font-black text-text">{res.age} years</div></div>
          <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Format</div><div className="text-sm font-bold text-text uppercase">{res.format} NIC</div></div>
          <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">New 12-Digit</div><div className="font-mono text-xs font-bold text-text">{res.newNic}</div></div>
          <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Old Format</div><div className="font-mono text-xs font-bold text-text">{res.oldNic || 'N/A (2000+)'}</div></div>
        </div>
      ) : (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs font-bold text-amber-600 dark:text-amber-400">
          Enter a valid Sri Lankan NIC number (e.g. 951234567V or 200612304567).
        </div>
      )}
    </div>
  );
}
