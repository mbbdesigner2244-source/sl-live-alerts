import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { X, Download, Check, Loader2, ShieldAlert, Waves, MapPin, Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';

export default function StatusPosterModal() {
  const { posterPayload, setPosterPayload, lang, t } = useApp();
  const posterRef = useRef(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'done'

  if (!posterPayload) return null;

  const { type, data } = posterPayload;
  const siteUrl = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/^https?:\/\//, '');

  const isCritical =
    type === 'alert'
      ? data.severity === 'critical' || data.severity === 'high'
      : data.impact === 'critical' || data.spillStatus === 'open';

  const gradientBg = isCritical
    ? 'linear-gradient(160deg, #450a0a 0%, #090d16 55%, #1c1917 100%)'
    : 'linear-gradient(160deg, #082f49 0%, #060b14 55%, #0f172a 100%)';

  const accentColor = isCritical ? '#ef4444' : '#38bdf8';

  const handleDownload = async () => {
    if (!posterRef.current) return;
    setStatus('loading');
    try {
      const dataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio: 3,
      });
      const link = document.createElement('a');
      link.download = `SL-Live-Alerts-${type}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      setStatus('done');
      setTimeout(() => setStatus('idle'), 2500);
    } catch (err) {
      console.error('Poster generation failed:', err);
      setStatus('idle');
    }
  };

  const handleWhatsApp = () => {
    const headline = type === 'alert' ? pickText(data.title, lang) : data.name;
    const text = encodeURIComponent(
      `🚨 SL Live Alerts\n${headline}\n📍 ${data.districtName || ''}\n🔗 https://${siteUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-surface border border-border rounded-3xl max-w-md w-full p-4 sm:p-5 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-text">{t.poster.title}</h3>
            <p className="text-[11px] text-muted">{t.poster.subtitle}</p>
          </div>
          <button
            onClick={() => setPosterPayload(null)}
            className="p-1.5 rounded-xl bg-surface-elevated border border-border text-muted hover:text-text"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 9:16 Preview Poster (captured by html-to-image at 3x) */}
        <div className="flex justify-center">
          <div
            ref={posterRef}
            className="w-[300px] h-[533px] rounded-2xl overflow-hidden flex flex-col justify-between p-6 text-white relative border border-white/15"
            style={{ background: gradientBg }}
          >
            {/* Subtle top glow */}
            <div
              className="absolute -top-20 -right-20 w-56 h-56 rounded-full blur-3xl opacity-30"
              style={{ background: accentColor }}
            />

            {/* Top Branding */}
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: accentColor }}
                >
                  <ShieldAlert className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-sm font-black tracking-tight">SL LIVE ALERTS</div>
                  <div className="text-[9px] text-white/70 uppercase tracking-widest">
                    Sri Lanka • Real-Time
                  </div>
                </div>
              </div>
              <span
                className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase"
                style={{ background: accentColor }}
              >
                LIVE
              </span>
            </div>

            {/* Center Content */}
            <div className="relative space-y-4 my-auto py-4">
              {type === 'alert' ? (
                <>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold">
                    <span>{data.catLabel}</span>
                    <span>•</span>
                    <span style={{ color: accentColor }}>{data.sevLabel}</span>
                  </div>
                  <h2 className="text-xl font-black leading-snug">
                    {pickText(data.title, lang)}
                  </h2>
                  <p className="text-xs text-white/85 leading-relaxed">
                    {pickText(data.summary, lang)}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white/90 pt-2">
                    <MapPin className="w-4 h-4" style={{ color: accentColor }} />
                    <span>{data.districtName}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold">
                    <Waves className="w-3.5 h-3.5" style={{ color: accentColor }} />
                    <span>{t.water.waterLevel}</span>
                  </div>
                  <h2 className="text-2xl font-black leading-tight">{data.name}</h2>
                  <p className="text-xs text-white/75 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {data.districtName}
                  </p>

                  <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-white/70">{t.water.waterLevel}</span>
                      <span className="text-4xl font-black font-mono" style={{ color: accentColor }}>
                        {data.levelPct}%
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-black/40 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${data.levelPct}%`, background: accentColor }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                      <div>
                        <div className="text-white/60 text-[9px]">{t.water.spillGates}</div>
                        <div className="font-extrabold">{data.gateLabel}</div>
                      </div>
                      <div>
                        <div className="text-white/60 text-[9px]">GloFAS</div>
                        <div className="font-extrabold font-mono">
                          {data.dischargeM3s ?? data.normalFlowM3s} m³/s
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Bottom Footer */}
            <div className="relative border-t border-white/15 pt-3 space-y-1.5">
              <div className="flex items-center justify-between text-[9px] text-white/70">
                <span>{t.poster.brandingNote}</span>
                <span className="font-mono">
                  {new Date().toLocaleDateString('en-GB')}
                </span>
              </div>
              <div
                className="rounded-xl px-3 py-2 text-center text-xs font-extrabold tracking-wide bg-white/10 border border-white/20 font-mono truncate"
              >
                {siteUrl}
              </div>
              <div className="text-center text-[9px] text-white/55">
                Emergency: 119 • 117 • 1990
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleDownload}
            disabled={status === 'loading'}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-fg text-xs font-extrabold hover:opacity-90 disabled:opacity-60 transition-all"
          >
            {status === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : status === 'done' ? (
              <Check className="w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>
              {status === 'loading'
                ? t.poster.generating
                : status === 'done'
                ? t.poster.downloaded
                : t.poster.download}
            </span>
          </button>

          <button
            onClick={handleWhatsApp}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] text-black text-xs font-extrabold hover:opacity-90 transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}
