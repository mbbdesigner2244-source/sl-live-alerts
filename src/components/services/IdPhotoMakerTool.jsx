import React, { useRef, useState } from 'react';
import { Camera, Download, Upload } from 'lucide-react';

export default function IdPhotoMakerTool() {
  const [src, setSrc] = useState('');
  const [preset, setPreset] = useState('sl'); // 'sl' (35x45mm) | 'us' (51x51mm)
  const [sheetUrl, setSheetUrl] = useState('');
  const imgRef = useRef(null);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSrc(String(reader.result || ''));
      setSheetUrl('');
    };
    reader.readAsDataURL(f);
  };

  // Generate exact 300 DPI 4x6 inch sheet (1200x1800px) with 8 aspect-locked photos & cut guides
  const buildSheet = () => {
    const img = imgRef.current;
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1800; // 6 in at 300 DPI
    canvas.height = 1200; // 4 in at 300 DPI
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const wMm = preset === 'us' ? 51 : 35;
    const hMm = preset === 'us' ? 51 : 45;
    const pw = Math.round((wMm / 25.4) * 300);
    const ph = Math.round((hMm / 25.4) * 300);
    const cols = preset === 'us' ? 2 : 4;
    const rows = preset === 'us' ? 1 : 2;
    const gapX = Math.round((canvas.width - cols * pw) / (cols + 1));
    const gapY = Math.round((canvas.height - rows * ph) / (rows + 1));

    const targetRatio = pw / ph;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (imgRatio > targetRatio) {
      sw = img.naturalHeight * targetRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / targetRatio;
      sy = (img.naturalHeight - sh) / 2;
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = gapX + c * (pw + gapX);
        const y = gapY + r * (ph + gapY);
        ctx.drawImage(img, sx, sy, sw, sh, x, y, pw, ph);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(x, y, pw, ph);
      }
    }
    setSheetUrl(canvas.toDataURL('image/png'));
  };

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div>
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary" />
          <span>Passport / NIC ID Photo Maker (300 DPI 4×6 Sheet)</span>
        </h3>
        <p className="text-xs text-muted mt-0.5">Auto center-crop with zero stretching + cutting guides for Studio Print</p>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold cursor-pointer">
          <Upload className="w-4 h-4" /> Upload Photo
          <input type="file" accept="image/*" onChange={onFile} className="hidden" />
        </label>
        <select value={preset} onChange={(e) => setPreset(e.target.value)} className="bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs font-bold text-text">
          <option value="sl">SL Passport / NIC (35×45mm — 8 photos)</option>
          <option value="us">US / Visa (51×51mm — 2 photos)</option>
        </select>
        {src && (
          <button onClick={buildSheet} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
            Generate 4×6 Sheet
          </button>
        )}
      </div>

      {src && <img ref={imgRef} src={src} alt="" className="max-h-40 rounded-xl border border-border" onLoad={buildSheet} />}

      {sheetUrl && (
        <div className="space-y-2">
          <img src={sheetUrl} alt="4x6 Sheet" className="w-full max-w-lg rounded-xl border border-border shadow-sm" />
          <a href={sheetUrl} download={`SL_ID_Photo_Sheet_4x6_${preset}.png`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold">
            <Download className="w-4 h-4" /> Download 300 DPI PNG
          </a>
        </div>
      )}
    </div>
  );
}
