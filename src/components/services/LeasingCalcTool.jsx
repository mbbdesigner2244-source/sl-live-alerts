import React, { useMemo, useState } from 'react';
import { Car, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function LeasingCalcTool() {
  const { lang } = useApp();
  const [price, setPrice] = useState(5000000);
  const [down, setDown] = useState(1500000);
  const [rate, setRate] = useState(14.5);
  const [years, setYears] = useState(5);

  const calc = useMemo(() => {
    const loan = Math.max(0, Number(price) - Number(down));
    const months = Math.max(1, Math.round(Number(years) * 12));
    const r = Number(rate) / 100 / 12;
    const emi = r > 0 ? (loan * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1) : loan / months;
    const totalPay = emi * months;
    const totalInterest = Math.max(0, totalPay - loan);
    const schedule = [];
    let bal = loan;
    for (let y = 1; y <= Math.min(10, Math.ceil(months / 12)); y++) {
      let yInt = 0, yPrin = 0;
      for (let m = 1; m <= 12 && (y - 1) * 12 + m <= months; m++) {
        const interest = bal * r;
        const principal = emi - interest;
        yInt += interest;
        yPrin += principal;
        bal = Math.max(0, bal - principal);
      }
      schedule.push({ year: y, principal: Math.round(yPrin), interest: Math.round(yInt), balance: Math.round(bal) });
    }
    return { loan, months, emi, totalPay, totalInterest, schedule };
  }, [price, down, rate, years]);

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Car className="w-5 h-5 text-indigo-500" />
          <span>{lang === 'si' ? 'ලීසිං & බැංකු ණය වාරික ගණකය (EMI)' : 'Leasing & Loan EMI Calculator'}</span>
        </h3>
        <button onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-elevated border border-border text-xs font-bold text-text">
          <Printer className="w-3.5 h-3.5" /> Print
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="space-y-1"><label className="font-bold text-muted">Total Value (LKR)</label><input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" /></div>
        <div className="space-y-1"><label className="font-bold text-muted">Down Payment</label><input type="number" value={down} onChange={(e) => setDown(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" /></div>
        <div className="space-y-1"><label className="font-bold text-muted">Annual Rate (%)</label><input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" /></div>
        <div className="space-y-1"><label className="font-bold text-muted">Term (Years)</label><input type="number" min="1" max="30" value={years} onChange={(e) => setYears(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono font-bold text-text" /></div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-2xl bg-indigo-500/12 border border-indigo-500/35 p-3"><div className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">Monthly EMI</div><div className="font-mono text-base font-black text-indigo-600 dark:text-indigo-400">Rs. {Math.round(calc.emi).toLocaleString()}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Loan Amount</div><div className="font-mono text-sm font-extrabold text-text">Rs. {Math.round(calc.loan).toLocaleString()}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Total Interest</div><div className="font-mono text-sm font-extrabold text-rose-500">Rs. {Math.round(calc.totalInterest).toLocaleString()}</div></div>
        <div className="rounded-2xl bg-surface-elevated border border-border p-3"><div className="text-[10px] text-muted">Total Payable</div><div className="font-mono text-sm font-extrabold text-text">Rs. {Math.round(calc.totalPay).toLocaleString()}</div></div>
      </div>

      <div className="rounded-2xl border border-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-elevated text-[10px] font-extrabold uppercase text-muted">
            <tr><th className="px-3 py-2">Year</th><th className="px-3 py-2 text-right">Principal</th><th className="px-3 py-2 text-right">Interest</th><th className="px-3 py-2 text-right">Balance</th></tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {calc.schedule.map((row) => (
              <tr key={row.year}><td className="px-3 py-2 font-bold">Year {row.year}</td><td className="px-3 py-2 text-right font-mono">Rs. {row.principal.toLocaleString()}</td><td className="px-3 py-2 text-right font-mono text-rose-500">Rs. {row.interest.toLocaleString()}</td><td className="px-3 py-2 text-right font-mono font-bold">Rs. {row.balance.toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
