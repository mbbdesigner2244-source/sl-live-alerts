import React, { useState } from 'react';
import { ImageDown, Upload, Download } from 'lucide-react';

export default function ImageOptimizerTool() {
  const [origInfo, setOrigInfo] = useState(null);
  const [outUrl, setOutUrl] = useState('');
  const [outSize, setOutSize] = useState(0);
  const [quality, setQuality] = useState(0.72);
  const [maxW, setMaxW] = useState(1280);
  const [rawImg, setRawImg] = useState(null);

  const runCompress = (img, q, mw) => {
    const scale = img.width > mw ? mw / img.width : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', q);
    setOutUrl(dataUrl);
    setOutSize(Math.round((dataUrl.length * 3) / 4));
  };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setOrigInfo({ name: f.name, size: f.size });
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setRawImg(img);
        runCompress(img, quality, maxW);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div>
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <ImageDown className="w-5 h-5 text-emerald-500" />
          <span>Image Compress & Resize (100% Browser Private)</span>
        </h3>
        <p className="text-xs text-muted mt-0.5">Shrink photos for gov portals & web uploads without leaving your phone</p>
      </div>

      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold cursor-pointer">
        <Upload className="w-4 h-4" /> Select Image
        <input type="file" accept="image/*" onChange={onFile} className="hidden" />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1">
          <label className="font-bold text-text">Quality: {Math.round(quality * 100)}%</label>
          <input type="range" min="0.2" max="0.95" step="0.05" value={quality} onChange={(e) => { const q = Number(e.target.value); setQuality(q); if (rawImg) runCompress(rawImg, q, maxW); }} className="w-full accent-primary" />
        </div>
        <div className="space-y-1">
          <label className="font-bold text-text">Max Width: {maxW}px</label>
          <input type="range" min="400" max="2400" step="100" value={maxW} onChange={(e) => { const mw = Number(e.target.value); setMaxW(mw); if (rawImg) runCompress(rawImg, quality, mw); }} className="w-full accent-primary" />
        </div>
      </div>

      {origInfo && outUrl && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-3 text-xs font-bold">
            <span className="px-3 py-1.5 rounded-xl bg-surface-elevated border border-border">Original: {(origInfo.size / 1024).toFixed(1)} KB</span>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-emerald-600 dark:text-emerald-400">Compressed: {(outSize / 1024).toFixed(1)} KB</span>
          </div>
          <a href={outUrl} download={`optimized-${origInfo.name.replace(/\.[^.]+$/, '')}.jpg`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
            <Download className="w-4 h-4" /> Download JPG
          </a>
        </div>
      )}
    </div>
  );
}
