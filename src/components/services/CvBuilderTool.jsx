import React, { useEffect, useMemo, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { FileText, Download, Upload, Loader2, Check, Search, Sparkles, Trash2 } from 'lucide-react';
import { CV_TEMPLATES_250, CV_CATEGORIES } from './cvTemplates250';
import { CvTemplateRenderer, A4_W, A4_H } from './CvTemplateRenderer';

// Fixed A4 pixel dimensions imported from CvTemplateRenderer (794x1123 at 96 DPI)
const TEMPLATES_50 = CV_TEMPLATES_250;

// HTML5 <canvas> Center-Crop to exact 1:1 square (400×400px) so html2canvas NEVER stretches photos
function cropImageToSquareDataUrl(file, size = 400) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

// Shared exact 794×1123 A4 Document (used identically for both Scaled Live Preview & Off-screen HD PDF Export)
function A4Document({ cv, layout, theme }) {
  const skillsList = cv.skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const fontFamily =
    layout.header === 'serif'
      ? 'Georgia, "Times New Roman", serif'
      : 'Inter, "Noto Sans Sinhala", "Noto Sans Tamil", system-ui, sans-serif';

  const headingStyle = {
    fontSize: '13px',
    fontWeight: 800,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: theme.primary,
    marginBottom: '8px',
    paddingBottom: '4px',
    borderBottom: `1.5px solid ${theme.soft}`,
  };

  const bodyStyle = {
    fontSize: '11.5px',
    lineHeight: 1.55,
    color: '#334155',
    wordBreak: 'normal',
    overflowWrap: 'break-word',
    whiteSpace: 'pre-line',
  };

  return (
    <div
      style={{
        width: `${A4_W}px`,
        height: `${A4_H}px`,
        boxSizing: 'border-box',
        overflow: 'hidden',
        backgroundColor: '#ffffff',
        color: '#0f172a',
        display: 'flex',
        flexDirection: 'row',
        fontFamily,
        margin: 0,
        padding: 0,
        border: 'none',
      }}
    >
      {/* Left Sidebar Layout */}
      {layout.sidebar === 'left' && (
        <aside
          style={{
            width: '268px',
            flexShrink: 0,
            backgroundColor: theme.primary,
            color: '#ffffff',
            padding: '40px 28px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: '26px',
          }}
        >
          {cv.photo && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <img
                src={cv.photo}
                alt="Profile"
                style={{
                  width: '132px',
                  height: '132px',
                  borderRadius: '9999px',
                  border: '4px solid rgba(255,255,255,0.65)',
                  display: 'block',
                }}
              />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                opacity: 0.85,
                borderBottom: '1px solid rgba(255,255,255,0.25)',
                paddingBottom: '4px',
              }}
            >
              Contact
            </div>
            <div style={{ fontSize: '11px', lineHeight: 1.6, wordBreak: 'break-word' }}>
              <div>{cv.phone}</div>
              <div>{cv.email}</div>
              <div>{cv.address}</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                opacity: 0.85,
                borderBottom: '1px solid rgba(255,255,255,0.25)',
                paddingBottom: '4px',
              }}
            >
              Skills
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {skillsList.map((s) => (
                <span
                  key={s}
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 600,
                    padding: '4px 9px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255,255,255,0.18)',
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                opacity: 0.85,
                borderBottom: '1px solid rgba(255,255,255,0.25)',
                paddingBottom: '4px',
              }}
            >
              Languages
            </div>
            <div style={{ fontSize: '11px', lineHeight: 1.6 }}>{cv.languages}</div>
          </div>
        </aside>
      )}

      {/* Main Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Header */}
        <header
          style={{
            padding: '36px 40px',
            backgroundColor:
              layout.header === 'solid'
                ? theme.primary
                : layout.header === 'strip' || layout.header === 'card'
                ? theme.soft
                : '#ffffff',
            color: layout.header === 'solid' ? '#ffffff' : '#0f172a',
            borderBottom: `4px solid ${theme.primary}`,
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}
        >
          {layout.sidebar !== 'left' && cv.photo && (
            <img
              src={cv.photo}
              alt="Profile"
              style={{
                width: '104px',
                height: '104px',
                borderRadius: '9999px',
                border:
                  layout.header === 'solid'
                    ? '3px solid rgba(255,255,255,0.7)'
                    : `3px solid ${theme.primary}`,
                flexShrink: 0,
                display: 'block',
              }}
            />
          )}
          <div style={{ minWidth: 0 }}>
            <h1
              style={{
                fontSize: '26px',
                fontWeight: 900,
                lineHeight: 1.2,
                margin: 0,
                letterSpacing: '-0.01em',
                wordBreak: 'normal',
                overflowWrap: 'break-word',
              }}
            >
              {cv.fullName}
            </h1>
            <div
              style={{
                fontSize: '13.5px',
                fontWeight: 700,
                marginTop: '6px',
                color: layout.header === 'solid' ? 'rgba(255,255,255,0.92)' : theme.primary,
              }}
            >
              {cv.role}
            </div>
            {layout.sidebar !== 'left' && (
              <div style={{ fontSize: '11px', marginTop: '8px', opacity: 0.82 }}>
                {cv.phone} &nbsp;•&nbsp; {cv.email} &nbsp;•&nbsp; {cv.address}
              </div>
            )}
          </div>
        </header>

        {/* Content Sections */}
        <div
          style={{
            padding: '32px 40px',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            flex: 1,
          }}
        >
          <section>
            <h2 style={headingStyle}>Profile Summary</h2>
            <p style={bodyStyle}>{cv.summary}</p>
          </section>

          <section>
            <h2 style={headingStyle}>Work Experience</h2>
            <p style={bodyStyle}>{cv.experience}</p>
          </section>

          <section>
            <h2 style={headingStyle}>Education</h2>
            <p style={bodyStyle}>{cv.education}</p>
          </section>

          {layout.sidebar !== 'left' && (
            <>
              <section>
                <h2 style={headingStyle}>Skills</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {skillsList.map((s) => (
                    <span
                      key={s}
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: '6px',
                        backgroundColor: theme.soft,
                        color: theme.dark,
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </section>

              <section>
                <h2 style={headingStyle}>Languages</h2>
                <p style={bodyStyle}>{cv.languages}</p>
              </section>
            </>
          )}

          <section>
            <h2 style={headingStyle}>Referees</h2>
            <p style={bodyStyle}>{cv.referees}</p>
          </section>
        </div>
      </div>

      {/* Right Accent Strip */}
      {layout.sidebar === 'right' && (
        <div style={{ width: '18px', flexShrink: 0, backgroundColor: theme.primary }} />
      )}
    </div>
  );
}

const EMPTY_CV = {
  photo: '',
  fullName: '',
  role: '',
  phone: '',
  email: '',
  address: '',
  summary: '',
  experience: '',
  education: '',
  skills: '',
  languages: '',
  referees: '',
};

const SAMPLE_CV = {
  photo: '',
  fullName: 'Kasun Perera',
  role: 'Software Engineer / Digital Marketing Executive',
  phone: '+94 77 123 4567',
  email: 'kasun.perera@email.com',
  address: 'Colombo, Sri Lanka',
  summary:
    'Results-driven professional with 4+ years of experience delivering reliable projects, leading cross-functional teams, and solving real-world problems.',
  experience:
    'Senior Executive — ABC Holdings (2022–Present)\n• Improved reporting efficiency by 35%\n• Managed client delivery across Western Province',
  education: 'BSc (Hons) in Information Technology — University of Colombo (2018–2022)',
  skills: 'Project Management, React, Excel, Communication, Data Analysis, Leadership',
  languages: 'Sinhala (Native), English (Fluent), Tamil (Working)',
  referees: 'Nimal Silva — Director, ABC Holdings (+94 71 987 6543)',
};

export default function CvBuilderTool() {
  const [step, setStep] = useState('templates'); // 'templates' | 'edit'
  const [selectedId, setSelectedId] = useState(TEMPLATES_50[0].id);
  const [exporting, setExporting] = useState(false);

  const exportRef = useRef(null);
  const previewWrapRef = useRef(null);
  const [previewScale, setPreviewScale] = useState(0.45);

  const [cv, setCv] = useState(EMPTY_CV);

  // Live preview fills subtle placeholder hints ONLY when a field is still empty; PDF export uses raw `cv`
  const previewData = useMemo(() => ({
    photo: cv.photo,
    fullName: cv.fullName || 'Your Full Name',
    role: cv.role || 'Your Job Title',
    phone: cv.phone || '+94 77 XXX XXXX',
    email: cv.email || 'yourname@email.com',
    address: cv.address || 'City, Sri Lanka',
    summary: cv.summary || 'Write a short 2–3 line summary about your skills, experience, and career goals...',
    experience: cv.experience || 'Job Title — Company (2022–Present)\n• Key responsibilities and achievements',
    education: cv.education || 'Degree / Diploma — Institute (Year)',
    skills: cv.skills || 'Skill 1, Skill 2, Skill 3',
    languages: cv.languages || 'Sinhala, English',
    referees: cv.referees || 'Name — Designation, Company (Phone)',
  }), [cv]);

  const activeTemplate = TEMPLATES_50.find((x) => x.id === selectedId) || TEMPLATES_50[0];
  const { layout, theme } = activeTemplate;

  // Keep scaled A4 live preview perfectly fitted to phone & desktop width
  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;
    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) setPreviewScale(Math.min(1, w / A4_W));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [step]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const croppedUrl = await cropImageToSquareDataUrl(file, 400);
      setCv((prev) => ({ ...prev, photo: croppedUrl }));
    } catch (err) {
      console.error('Photo crop failed:', err);
    }
  };

  // High-Resolution 300-DPI-grade Zero-Border A4 PDF Export
  const downloadPdf = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(exportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: A4_W,
        height: A4_H,
        windowWidth: A4_W,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });
      pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
      pdf.save(`${(cv.fullName || 'Resume').replace(/\s+/g, '_')}_CV.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Off-screen Fixed A4 Export Container (794×1123px — never stretched or affected by mobile viewport) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-9999px',
          top: 0,
          width: `${A4_W}px`,
          height: `${A4_H}px`,
          overflow: 'hidden',
          boxSizing: 'border-box',
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <div ref={exportRef} style={{ width: `${A4_W}px`, height: `${A4_H}px` }}>
          <CvTemplateRenderer template={activeTemplate} data={cv} />
        </div>
      </div>

      {/* Controls Bar */}
      <div className="rounded-3xl bg-surface border border-border p-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
        <div>
          <h3 className="text-base font-extrabold text-text flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <span>250-Template Job CV Builder (HD A4 PDF)</span>
          </h3>
          <p className="text-xs text-muted">
            Active: <strong className="text-text">#{activeTemplate.number} {activeTemplate.name}</strong> · {activeTemplate.category}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setStep('templates')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              step === 'templates'
                ? 'bg-primary text-primary-fg border-primary'
                : 'bg-surface-elevated text-muted border-border'
            }`}
          >
            Templates (250)
          </button>
          <button
            onClick={() => setStep('edit')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              step === 'edit'
                ? 'bg-primary text-primary-fg border-primary'
                : 'bg-surface-elevated text-muted border-border'
            }`}
          >
            Edit & Preview
          </button>
          <button
            onClick={downloadPdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-500 disabled:opacity-60"
          >
            {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* 250-Template Gallery with Real WYSIWYG Scaled Thumbnails (sample data) */}
      {step === 'templates' && (
        <TemplateGallery250
          templates={CV_TEMPLATES_250}
          categories={CV_CATEGORIES}
          selectedId={selectedId}
          cvData={cv.fullName ? cv : SAMPLE_CV}
          onSelect={(id) => {
            setSelectedId(id);
            setStep('edit');
          }}
        />
      )}

      {/* Edit Form + Exact Scaled A4 Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {step === 'edit' && (
          <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 flex flex-col gap-4 text-xs shadow-sm">
            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-border">
              <button
                type="button"
                onClick={() => setCv(SAMPLE_CV)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/12 text-primary border border-primary/25 font-bold hover:bg-primary/20"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>✨ උදාහරණ දත්ත පුරවන්න (Fill Sample)</span>
              </button>
              <button
                type="button"
                onClick={() => setCv(EMPTY_CV)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-elevated text-muted border border-border font-bold hover:text-danger hover:border-danger/40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>🗑️ සියල්ල හිස් කරන්න (Clear All)</span>
              </button>
            </div>

            <label className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-surface-elevated border border-dashed border-primary/40 cursor-pointer font-bold text-primary hover:bg-primary/5">
              <Upload className="w-4 h-4" />
              <span>ඡායාරූපය එක් කරන්න / Upload Photo (Auto 1:1 Crop)</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-text">සම්පූර්ණ නම (Full Name)</label>
                <input
                  value={cv.fullName}
                  onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
                  placeholder="උදා: කසුන් පෙරේරා / Kasun Perera"
                  className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-text">රැකියා තනතුර (Job Title)</label>
                <input
                  value={cv.role}
                  onChange={(e) => setCv({ ...cv, role: e.target.value })}
                  placeholder="උදා: Digital Marketing Executive / Software Engineer"
                  className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-text">දුරකථන අංකය (Phone Number)</label>
                <input
                  value={cv.phone}
                  onChange={(e) => setCv({ ...cv, phone: e.target.value })}
                  placeholder="උදා: +94 77 123 4567"
                  className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-text">විද්‍යුත් තැපෑල (Email Address)</label>
                <input
                  type="email"
                  value={cv.email}
                  onChange={(e) => setCv({ ...cv, email: e.target.value })}
                  placeholder="උදා: yourname@email.com"
                  className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-text">ලිපිනය / නගරය (Location / Address)</label>
              <input
                value={cv.address}
                onChange={(e) => setCv({ ...cv, address: e.target.value })}
                placeholder="උදා: අනුරාධපුර / Colombo, Sri Lanka"
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-text">ඔබ ගැන කෙටි හැඳින්වීමක් (Profile Summary)</label>
              <textarea
                value={cv.summary}
                onChange={(e) => setCv({ ...cv, summary: e.target.value })}
                placeholder="ඔබේ හැකියාවන්, පළපුරුද්ද සහ ඉලක්ක ගැන පේළි 2-3කින් ලියන්න..."
                className="min-h-[96px] w-full resize-y bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-text">රැකියා පළපුරුද්ද (Work Experience)</label>
              <textarea
                value={cv.experience}
                onChange={(e) => setCv({ ...cv, experience: e.target.value })}
                placeholder={'තනතුර — ආයතනය (2022–වර්තමානය)\n• ප්‍රධාන වගකීම් සහ ජයග්‍රහණ'}
                className="min-h-[110px] w-full resize-y bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-text">අධ්‍යාපන සුදුසුකම් (Education)</label>
              <textarea
                value={cv.education}
                onChange={(e) => setCv({ ...cv, education: e.target.value })}
                placeholder={'උපාධිය / ඩිප්ලෝමාව — ආයතනය (වර්ෂය)\nG.C.E. A/L & O/L සුදුසුකම්'}
                className="min-h-[90px] w-full resize-y bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-text">හැකියාවන් (Skills — කොමා වලින් වෙන් කරන්න)</label>
              <input
                value={cv.skills}
                onChange={(e) => setCv({ ...cv, skills: e.target.value })}
                placeholder="උදා: Graphic Design, Canva, Social Media Marketing, Excel"
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-text">භාෂා හැකියාවන් (Languages)</label>
              <input
                value={cv.languages}
                onChange={(e) => setCv({ ...cv, languages: e.target.value })}
                placeholder="උදා: Sinhala (Native), English (Fluent), Tamil (Basic)"
                className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-text">නිර්දේශකයින් (Referees)</label>
              <textarea
                value={cv.referees}
                onChange={(e) => setCv({ ...cv, referees: e.target.value })}
                placeholder="නම — තනතුර, ආයතනය (දුරකථන අංකය)"
                className="min-h-[80px] w-full resize-y bg-surface-elevated border border-border rounded-xl px-3 py-2.5 text-text placeholder:text-muted/70 focus:outline-none focus:border-primary leading-relaxed"
              />
            </div>
          </div>
        )}

        {/* Scaled Live A4 Preview matching 100% of the exported PDF */}
        <div
          ref={previewWrapRef}
          className={`${step === 'templates' ? 'lg:col-span-2' : ''} w-full overflow-hidden rounded-2xl shadow-xl bg-white border border-border`}
          style={{ height: `${Math.round(A4_H * previewScale)}px` }}
        >
          <div
            style={{
              width: `${A4_W}px`,
              height: `${A4_H}px`,
              transform: `scale(${previewScale})`,
              transformOrigin: 'top left',
            }}
          >
            <CvTemplateRenderer template={activeTemplate} data={previewData} />
          </div>
        </div>
      </div>
    </div>
  );
}

const TemplateCardThumb = React.memo(function TemplateCardThumb({ tpl, cvData, active, onSelect }) {
  const thumbScale = 0.21;
  return (
    <button
      onClick={() => onSelect(tpl.id)}
      data-template-card={tpl.id}
      data-card-layout={tpl.layout.id}
      className={`text-left rounded-2xl border p-2 transition-all bg-surface flex flex-col gap-1.5 ${
        active ? 'border-primary ring-2 ring-primary/40' : 'border-border hover:border-primary/50'
      }`}
    >
      {/* Real Scaled WYSIWYG A4 Thumbnail (NO fake grey wireframes!) */}
      <div
        className="w-full overflow-hidden rounded-xl bg-white border border-slate-200 shadow-sm mx-auto"
        style={{ height: `${Math.round(A4_H * thumbScale)}px`, width: `${Math.round(A4_W * thumbScale)}px`, maxWidth: '100%' }}
      >
        <div
          style={{
            width: `${A4_W}px`,
            height: `${A4_H}px`,
            transform: `scale(${thumbScale})`,
            transformOrigin: 'top left',
            pointerEvents: 'none',
          }}
        >
          <CvTemplateRenderer template={tpl} data={cvData} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-1 px-0.5">
        <span className="text-[11px] font-extrabold text-text truncate">{tpl.name}</span>
        {active && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
      </div>
      <div className="text-[9.5px] text-muted truncate px-0.5">{tpl.category} · {tpl.skillStyle}</div>
    </button>
  );
});

function TemplateGallery250({ templates, categories, selectedId, cvData, onSelect }) {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(12);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return templates.filter((t) => {
      if (cat !== 'All' && t.category !== cat) return false;
      if (!query) return true;
      return `${t.id} ${t.name} ${t.category} ${t.theme.name} ${t.layout.name}`.toLowerCase().includes(query);
    });
  }, [templates, cat, q]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={q}
            onChange={(e) => { setQ(e.target.value); setLimit(12); }}
            placeholder="Search 250 designs (e.g. ATS, Dark, Teal)..."
            className="w-full bg-surface border border-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
          />
        </div>
        <span className="text-[11px] font-bold text-muted">{filtered.length} real Canva-style designs</span>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => { setCat(c); setLimit(12); }}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 border ${
              cat === c ? 'bg-primary text-primary-fg border-primary' : 'bg-surface text-muted border-border hover:text-text'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.slice(0, limit).map((tpl) => (
          <TemplateCardThumb
            key={tpl.id}
            tpl={tpl}
            cvData={cvData}
            active={tpl.id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </div>

      {filtered.length > limit && (
        <div className="text-center pt-1">
          <button
            onClick={() => setLimit((n) => n + 12)}
            className="px-5 py-2.5 rounded-xl bg-surface border border-border text-xs font-extrabold text-primary hover:border-primary/50"
          >
            Load More ({filtered.length - limit} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
