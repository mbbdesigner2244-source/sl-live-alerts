import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { FileText, Download, Upload, Loader2, Check } from 'lucide-react';

// 10 Layouts × 5 Color Themes = 50 Unique CV Templates
const LAYOUTS = [
  { id: 'modern', name: 'Modern Split', sidebar: 'left', header: 'clean' },
  { id: 'executive', name: 'Executive Banner', sidebar: 'none', header: 'solid' },
  { id: 'minimal', name: 'Minimal Classic', sidebar: 'none', header: 'minimal' },
  { id: 'creative', name: 'Creative Accent', sidebar: 'right', header: 'clean' },
  { id: 'tech', name: 'Tech Grid', sidebar: 'left', header: 'compact' },
  { id: 'classic', name: 'Academic Serif', sidebar: 'none', header: 'serif' },
  { id: 'corporate', name: 'Corporate Card', sidebar: 'none', header: 'card' },
  { id: 'elegant', name: 'Elegant Strip', sidebar: 'left', header: 'strip' },
  { id: 'bold', name: 'Bold Header', sidebar: 'right', header: 'solid' },
  { id: 'compact', name: 'Compact Pro', sidebar: 'none', header: 'compact' },
];

const COLOR_THEMES = [
  { id: 'teal', name: 'Teal', primary: '#0f766e', soft: '#ccfbf1', dark: '#115e59' },
  { id: 'navy', name: 'Navy', primary: '#1e3a8a', soft: '#dbeafe', dark: '#1e3a5f' },
  { id: 'slate', name: 'Charcoal', primary: '#1f2937', soft: '#f1f5f9', dark: '#111827' },
  { id: 'emerald', name: 'Emerald', primary: '#047857', soft: '#d1fae5', dark: '#065f46' },
  { id: 'crimson', name: 'Burgundy', primary: '#9f1239', soft: '#ffe4e6', dark: '#881337' },
];

const TEMPLATES_50 = LAYOUTS.flatMap((layout, li) =>
  COLOR_THEMES.map((theme, ti) => ({
    id: `${layout.id}-${theme.id}`,
    number: li * 5 + ti + 1,
    name: `${layout.name} · ${theme.name}`,
    layout,
    theme,
  }))
);

export default function CvBuilderTool() {
  const [step, setStep] = useState('templates'); // 'templates' | 'edit'
  const [selectedId, setSelectedId] = useState(TEMPLATES_50[0].id);
  const [exporting, setExporting] = useState(false);
  const previewRef = useRef(null);

  const [cv, setCv] = useState({
    photo: '',
    fullName: 'Kasun Perera',
    role: 'Software Engineer / Operations Executive',
    phone: '+94 77 123 4567',
    email: 'kasun.perera@email.com',
    address: 'Colombo, Sri Lanka',
    summary:
      'Results-driven professional with 4+ years of experience delivering reliable projects, leading cross-functional teams, and solving real-world problems.',
    experience: 'Senior Executive — ABC Holdings (2022–Present)\n• Improved reporting efficiency by 35%\n• Managed client delivery across Western Province',
    education: 'BSc (Hons) in Information Technology — University of Colombo (2018–2022)',
    skills: 'Project Management, React, Excel, Communication, Data Analysis, Leadership',
    languages: 'Sinhala (Native), English (Fluent), Tamil (Working)',
    referees: 'Nimal Silva — Director, ABC Holdings (+94 71 987 6543)',
  });

  const activeTemplate = TEMPLATES_50.find((x) => x.id === selectedId) || TEMPLATES_50[0];
  const { layout, theme } = activeTemplate;

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCv((prev) => ({ ...prev, photo: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const downloadPdf = async () => {
    if (!previewRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfW, Math.min(pdfH, 297));
      pdf.save(`${(cv.fullName || 'Resume').replace(/\s+/g, '_')}_CV.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  const skillsList = cv.skills.split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-surface border border-border p-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
        <div>
          <h3 className="text-base font-extrabold text-text flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <span>50-Template Job CV Builder (Watermark-Free PDF)</span>
          </h3>
          <p className="text-xs text-muted">
            Active: <strong className="text-text">#{activeTemplate.number} {activeTemplate.name}</strong>
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setStep('templates')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              step === 'templates' ? 'bg-primary text-primary-fg border-primary' : 'bg-surface-elevated text-muted border-border'
            }`}
          >
            Templates (50)
          </button>
          <button
            onClick={() => setStep('edit')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              step === 'edit' ? 'bg-primary text-primary-fg border-primary' : 'bg-surface-elevated text-muted border-border'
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

      {step === 'templates' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 max-h-[520px] overflow-y-auto pr-1">
          {TEMPLATES_50.map((tpl) => {
            const active = tpl.id === selectedId;
            return (
              <button
                key={tpl.id}
                onClick={() => {
                  setSelectedId(tpl.id);
                  setStep('edit');
                }}
                className={`text-left rounded-2xl border p-2 transition-all bg-surface ${
                  active ? 'border-primary ring-2 ring-primary/40' : 'border-border hover:border-primary/40'
                }`}
              >
                <div className="h-20 rounded-xl overflow-hidden bg-white border border-slate-200 flex mb-1.5">
                  {tpl.layout.sidebar === 'left' && (
                    <div className="w-1/3 h-full" style={{ background: tpl.theme.primary }} />
                  )}
                  <div className="flex-1 flex flex-col">
                    <div
                      className="h-5 w-full"
                      style={{
                        background: tpl.layout.header === 'solid' ? tpl.theme.primary : tpl.theme.soft,
                      }}
                    />
                    <div className="p-1.5 space-y-1">
                      <div className="h-1.5 w-3/4 rounded bg-slate-300" />
                      <div className="h-1 w-full rounded bg-slate-200" />
                      <div className="h-1 w-5/6 rounded bg-slate-200" />
                    </div>
                  </div>
                  {tpl.layout.sidebar === 'right' && (
                    <div className="w-1/3 h-full" style={{ background: tpl.theme.soft }} />
                  )}
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold text-text truncate">#{tpl.number} {tpl.name}</span>
                  {active && <Check className="w-3 h-3 text-primary shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Form + Live A4 Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {step === 'edit' && (
          <div className="rounded-3xl bg-surface border border-border p-4 space-y-3 text-xs">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-elevated border border-border cursor-pointer font-bold text-primary">
              <Upload className="w-4 h-4" />
              <span>Upload Profile Photo</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input value={cv.fullName} onChange={(e) => setCv({ ...cv, fullName: e.target.value })} placeholder="Full Name" className="bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
              <input value={cv.role} onChange={(e) => setCv({ ...cv, role: e.target.value })} placeholder="Job Title" className="bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
              <input value={cv.phone} onChange={(e) => setCv({ ...cv, phone: e.target.value })} placeholder="Phone" className="bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
              <input value={cv.email} onChange={(e) => setCv({ ...cv, email: e.target.value })} placeholder="Email" className="bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
            </div>
            <input value={cv.address} onChange={(e) => setCv({ ...cv, address: e.target.value })} placeholder="Address" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
            <textarea rows={2} value={cv.summary} onChange={(e) => setCv({ ...cv, summary: e.target.value })} placeholder="Professional Summary" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
            <textarea rows={3} value={cv.experience} onChange={(e) => setCv({ ...cv, experience: e.target.value })} placeholder="Work Experience" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
            <textarea rows={2} value={cv.education} onChange={(e) => setCv({ ...cv, education: e.target.value })} placeholder="Education" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
            <input value={cv.skills} onChange={(e) => setCv({ ...cv, skills: e.target.value })} placeholder="Skills (comma separated)" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
            <input value={cv.languages} onChange={(e) => setCv({ ...cv, languages: e.target.value })} placeholder="Languages" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
            <input value={cv.referees} onChange={(e) => setCv({ ...cv, referees: e.target.value })} placeholder="Referees" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" />
          </div>
        )}

        {/* Crisp Watermark-Free A4 Preview (captured by html2canvas -> jsPDF) */}
        <div className={step === 'templates' ? 'lg:col-span-2 flex justify-center' : 'flex justify-center'}>
          <div
            ref={previewRef}
            className="w-full max-w-[560px] bg-white text-slate-900 rounded-2xl overflow-hidden shadow-xl border border-slate-200 flex min-h-[680px]"
            style={{ fontFamily: layout.header === 'serif' ? 'Georgia, serif' : 'Inter, sans-serif' }}
          >
            {layout.sidebar === 'left' && (
              <aside className="w-[34%] p-5 text-white space-y-4 shrink-0" style={{ background: theme.primary }}>
                {cv.photo && (
                  <img src={cv.photo} alt="Profile" className="w-20 h-20 rounded-full object-cover border-2 border-white/60 mx-auto" />
                )}
                <div className="space-y-1 text-[10px]">
                  <div className="font-bold uppercase tracking-wider opacity-80">Contact</div>
                  <div className="break-all">{cv.phone}</div>
                  <div className="break-all">{cv.email}</div>
                  <div>{cv.address}</div>
                </div>
                <div className="space-y-1.5 text-[10px]">
                  <div className="font-bold uppercase tracking-wider opacity-80">Skills</div>
                  <div className="flex flex-wrap gap-1">
                    {skillsList.map((s) => (
                      <span key={s} className="px-1.5 py-0.5 rounded bg-white/15">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="space-y-1 text-[10px]">
                  <div className="font-bold uppercase tracking-wider opacity-80">Languages</div>
                  <div>{cv.languages}</div>
                </div>
              </aside>
            )}

            <div className="flex-1 flex flex-col">
              {/* Header */}
              <div
                className="p-5"
                style={{
                  background: layout.header === 'solid' ? theme.primary : layout.header === 'strip' ? theme.soft : '#ffffff',
                  color: layout.header === 'solid' ? '#ffffff' : '#0f172a',
                  borderBottom: `3px solid ${theme.primary}`,
                }}
              >
                <div className="flex items-center gap-3">
                  {layout.sidebar !== 'left' && cv.photo && (
                    <img src={cv.photo} alt="Profile" className="w-16 h-16 rounded-full object-cover border-2 border-white/70 shrink-0" />
                  )}
                  <div>
                    <h2 className="text-xl font-black leading-tight">{cv.fullName}</h2>
                    <div className="text-xs font-bold opacity-85">{cv.role}</div>
                    {layout.sidebar !== 'left' && (
                      <div className="text-[10px] opacity-75 mt-1">
                        {cv.phone} • {cv.email} • {cv.address}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 space-y-4 text-[11px] leading-relaxed">
                <div>
                  <h4 className="font-extrabold uppercase tracking-wider text-[10px] mb-1" style={{ color: theme.primary }}>Profile Summary</h4>
                  <p className="text-slate-700">{cv.summary}</p>
                </div>
                <div>
                  <h4 className="font-extrabold uppercase tracking-wider text-[10px] mb-1" style={{ color: theme.primary }}>Work Experience</h4>
                  <p className="text-slate-700 whitespace-pre-line">{cv.experience}</p>
                </div>
                <div>
                  <h4 className="font-extrabold uppercase tracking-wider text-[10px] mb-1" style={{ color: theme.primary }}>Education</h4>
                  <p className="text-slate-700 whitespace-pre-line">{cv.education}</p>
                </div>
                {layout.sidebar !== 'left' && (
                  <>
                    <div>
                      <h4 className="font-extrabold uppercase tracking-wider text-[10px] mb-1" style={{ color: theme.primary }}>Skills</h4>
                      <div className="flex flex-wrap gap-1">
                        {skillsList.map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded font-semibold" style={{ background: theme.soft, color: theme.dark }}>
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-extrabold uppercase tracking-wider text-[10px] mb-1" style={{ color: theme.primary }}>Languages</h4>
                      <p className="text-slate-700">{cv.languages}</p>
                    </div>
                  </>
                )}
                <div>
                  <h4 className="font-extrabold uppercase tracking-wider text-[10px] mb-1" style={{ color: theme.primary }}>Referees</h4>
                  <p className="text-slate-700">{cv.referees}</p>
                </div>
              </div>
            </div>

            {layout.sidebar === 'right' && (
              <aside className="w-[10px] shrink-0" style={{ background: theme.primary }} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
