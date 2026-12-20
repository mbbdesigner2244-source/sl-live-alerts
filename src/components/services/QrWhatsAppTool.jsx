import React, { useState } from 'react';
import { QrCode, ExternalLink, Copy, Check } from 'lucide-react';

export default function QrWhatsAppTool() {
  const [text, setText] = useState('https://sl-live-alerts.pages.dev');
  const [phone, setPhone] = useState('9477');
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(text || 'https://sl-live-alerts.pages.dev')}`;
  const cleanPhone = phone.replace(/[^\d]/g, '').replace(/^0/, '94');
  const waUrl = `https://wa.me/${cleanPhone}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;

  const copyWa = async () => {
    try {
      await navigator.clipboard.writeText(waUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-5 shadow-sm">
      <h3 className="text-base font-extrabold text-text flex items-center gap-2">
        <QrCode className="w-5 h-5 text-primary" />
        <span>QR Code & WhatsApp Direct Link Maker</span>
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
        <div className="space-y-2">
          <label className="text-xs font-bold text-text">QR Content (URL / Text / Wi-Fi)</label>
          <input value={text} onChange={(e) => setText(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-text" />
          <div className="p-3 bg-white rounded-2xl border border-border w-fit">
            <img src={qrSrc} alt="QR Code" className="w-44 h-44" />
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="font-extrabold text-text">WhatsApp Direct Link (wa.me)</div>
          <div className="space-y-1"><label className="text-muted font-bold">Phone (e.g. 0771234567)</label><input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-mono text-text" /></div>
          <div className="space-y-1"><label className="text-muted font-bold">Prefilled Message (optional)</label><textarea value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Hello!" className="w-full min-h-[70px] bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" /></div>
          <div className="flex flex-wrap gap-2">
            <button onClick={copyWa} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-surface-elevated border border-border font-bold text-text">
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />} Copy Link
            </button>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#25D366] text-black font-extrabold">
              Open WhatsApp <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
