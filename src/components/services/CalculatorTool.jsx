import React, { useState } from 'react';
import { Calculator, Delete, History } from 'lucide-react';

export default function CalculatorTool({ lang }) {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sl_calc_hist_v1') || '[]');
    } catch {
      return [];
    }
  });

  const safeEvaluate = (raw) => {
    const cleaned = raw.replace(/×/g, '*').replace(/÷/g, '/').replace(/%/g, '/100');
    if (!/^[0-9+\-*/.() ]+$/.test(cleaned)) return null;
    try {
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict"; return (${cleaned})`)();
      if (!Number.isFinite(val)) return 'Error';
      return String(Math.round(val * 1000000) / 1000000);
    } catch {
      return 'Error';
    }
  };

  const press = (key) => {
    if (key === 'C') {
      setExpr('');
      setResult('0');
      return;
    }
    if (key === '⌫') {
      setExpr((prev) => prev.slice(0, -1));
      return;
    }
    if (key === '=') {
      if (!expr) return;
      const out = safeEvaluate(expr);
      if (out != null) {
        setResult(out);
        if (out !== 'Error') {
          const entry = `${expr} = ${out}`;
          const next = [entry, ...history].slice(0, 8);
          setHistory(next);
          try {
            localStorage.setItem('sl_calc_hist_v1', JSON.stringify(next));
          } catch {}
          setExpr(out);
        }
      }
      return;
    }
    setExpr((prev) => prev + key);
  };

  const keys = [
    ['C', '⌫', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['00', '0', '.', '='],
  ];

  return (
    <div className="max-w-sm mx-auto rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-4 shadow-sm">
      <h3 className="text-base font-extrabold text-text flex items-center gap-2">
        <Calculator className="w-5 h-5 text-primary" />
        <span>{lang === 'si' ? 'සාමාන්‍ය කැල්කියුලේටරය' : lang === 'ta' ? 'கணிப்பான்' : 'Calculator'}</span>
      </h3>

      {/* Display */}
      <div className="rounded-2xl bg-surface-elevated border border-border p-4 text-right space-y-1 min-h-[82px] flex flex-col justify-end overflow-hidden">
        <div className="text-xs font-mono text-muted truncate min-h-[16px]">{expr || '0'}</div>
        <div className="text-3xl font-mono font-black text-text truncate">{result}</div>
      </div>

      {/* Keypad */}
      <div className="space-y-2">
        {keys.map((row, ri) => (
          <div key={ri} className="grid grid-cols-4 gap-2">
            {row.map((k) => {
              const isOp = ['÷', '×', '-', '+', '%'].includes(k);
              const isEq = k === '=';
              const isClear = k === 'C';
              return (
                <button
                  key={k}
                  onClick={() => press(k)}
                  className={`h-12 rounded-2xl text-sm font-extrabold font-mono transition-all active:scale-95 flex items-center justify-center ${
                    isEq
                      ? 'bg-primary text-primary-fg shadow-sm'
                      : isClear
                      ? 'bg-danger/15 text-danger border border-danger/25'
                      : isOp
                      ? 'bg-primary/12 text-primary border border-primary/20'
                      : 'bg-surface-elevated text-text border border-border hover:border-primary/40'
                  }`}
                >
                  {k === '⌫' ? <Delete className="w-4 h-4" /> : k}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="pt-2 border-t border-border/70 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-muted">
            <span className="inline-flex items-center gap-1"><History className="w-3 h-3" /> History</span>
            <button
              onClick={() => {
                setHistory([]);
                localStorage.removeItem('sl_calc_hist_v1');
              }}
              className="text-danger hover:underline"
            >
              Clear
            </button>
          </div>
          <div className="max-h-28 overflow-y-auto space-y-1">
            {history.map((h, i) => (
              <div key={i} className="text-[11px] font-mono text-muted text-right bg-surface-elevated/60 rounded-lg px-2 py-1">
                {h}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
