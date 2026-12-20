import React, { useMemo, useState } from 'react';
import { Landmark, Search, ExternalLink, CheckCircle2, Printer, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const GOV_FORMS_DATA = [
  {
    id: 'passport',
    category: 'Passport & Visa',
    code: 'Form K - 35 A',
    title: { si: 'විදේශ ගමන් බලපත්‍ර අයදුම්පත (Passport)', en: 'Passport Application (New / Renewal)', ta: 'கடவுச்சீட்டு விண்ணப்பம்' },
    agency: 'Dept. of Immigration & Emigration',
    phone: '1962',
    url: 'https://www.immigration.gov.lk/pages_e.php?id=24',
    printNote: 'Print on white A4 paper (Laser), black or blue ink.',
    docs: ['Original Birth Certificate + Copy', 'Original NIC + Copy', 'Authorized studio photo receipt', 'Current Passport (if renewal)', 'Parental consent letter (for child passport)'],
  },
  {
    id: 'nic',
    category: 'Identity (NIC)',
    code: 'DRP/OP/01',
    title: { si: 'ජාතික හැඳුනුම්පත් අයදුම්පත (NIC)', en: 'NIC Application (New / Lost / Amend)', ta: 'தேசிய அடையாள அட்டை விண்ணப்பம்' },
    agency: 'Dept. for Registration of Persons (DRP)',
    phone: '011 522 6126',
    url: 'https://drp.gov.lk/en/downloads.php',
    printNote: 'A4 single-sided white paper; GN certification required.',
    docs: ['Original Birth Certificate', 'GN certified application (V1/V7/V8)', 'Studio color photo receipt', 'Police report (only if lost)'],
  },
  {
    id: 'dmt-transfer',
    category: 'Vehicles & License',
    code: 'MTA 6 & MTA 8',
    title: { si: 'වාහන පැවරීම / ලියාපදිංචිය & බලපත්‍ර', en: 'Vehicle Transfer (MTA 6/8), CMT 65 & License', ta: 'வாகன மாற்றம் & சாரதி அனுமதிப்பத்திரம்' },
    agency: 'Dept. of Motor Traffic (DMT / RMV)',
    phone: '011 269 4331',
    url: 'https://dmt.gov.lk/',
    extraUrl: 'https://dmtappointments.dmt.gov.lk/',
    printNote: 'MTA 6/8 must be printed on A4 and signed with revenue stamps.',
    docs: ['Original Vehicle Registration Book (CR)', 'Valid Insurance & Emission Test (VET)', 'Seller & Buyer NIC copies', 'NTMI medical certificate (for Driving License)'],
  },
  {
    id: 'rgd',
    category: 'Certificates (RGD)',
    code: 'B63A / M108 / D63A',
    title: { si: 'උප්පැන්න / විවාහ / මරණ සහතික පිටපත්', en: 'Birth, Marriage & Death Certificate Copies', ta: 'பிறப்பு, திருமண, இறப்பு சான்றிதழ் நகல்கள்' },
    agency: 'Registrar General Department (RGD)',
    phone: '011 288 9488',
    url: 'https://www.rgd.gov.lk/',
    printNote: 'White A4 paper; bring registration district & date details.',
    docs: ['Exact date & place of event', 'Applicant NIC copy', 'Original extract number (if known)', 'Fee receipt from DS office / bank'],
  },
  {
    id: 'police',
    category: 'Police Clearance',
    code: 'PCC Online',
    title: { si: 'පොලිස් නිෂ්කාශන වාර්තාව (Clearance)', en: 'Police Clearance Certificate (Local & Foreign)', ta: 'பொலிஸ் நற்சான்றிதழ்' },
    agency: 'Sri Lanka Police',
    phone: '119 / 011 242 1111',
    url: 'https://www.police.lk/',
    printNote: 'Keep digital PDF receipt from online application.',
    docs: ['NIC copy', 'Passport bio page copy', 'Birth Certificate copy', 'Current residence details (last 5 years)'],
  },
  {
    id: 'ird',
    category: 'Tax (IRD)',
    code: 'TIN / e-Services',
    title: { si: 'TIN අංකය & ආදායම් බදු ලියාපදිංචිය', en: 'TIN Registration & Income Tax (APIT)', ta: 'TIN பதிவு & வருமான வரி' },
    agency: 'Inland Revenue Department (IRD)',
    phone: '1944',
    url: 'https://www.ird.gov.lk/',
    printNote: 'Submit online via IRD e-Services or print confirmation.',
    docs: ['Original NIC scan', 'Mobile number & valid email', 'Address verification document', 'Employer T-10 (if salaried)'],
  },
  {
    id: 'epf-etf',
    category: 'EPF & ETF',
    code: 'Form K / 30% Loan',
    title: { si: 'EPF විශ්‍රාම / 30% ණය & B-Card', en: 'EPF Refund / 30% Housing & ETF Claims', ta: 'EPF & ETF உரிமைகோரல்' },
    agency: 'CBSL EPF Department',
    phone: '011 220 6600',
    url: 'https://epf.lk/',
    extraUrl: 'https://etfb.lk/',
    printNote: 'Print on A4; ensure employer seals match B-Card.',
    docs: ['EPF B-Card', 'NIC & Birth Certificate copies', 'Bank passbook first page copy', 'Employer termination/retirement letter'],
  },
  {
    id: 'exams-mfa',
    category: 'Exams & Attestation',
    code: 'O/L · A/L · MFA',
    title: { si: 'විභාග සහතික & විදේශ සත්‍යාපනය', en: 'O/L, A/L Certificate Copies & MFA Attestation', ta: 'பரீட்சை சான்றிதழ் & வெளிவிவகார உறுதிப்படுத்தல்' },
    agency: 'Dept. of Examinations & MFA',
    phone: '1911',
    url: 'https://www.doenets.lk/',
    extraUrl: 'https://www.mfa.gov.lk/',
    printNote: 'Bring original certificates when visiting MFA Consular Division.',
    docs: ['Exam index number & year', 'NIC / Passport copy', 'Original certificates for MFA attestation', 'Online payment receipt'],
  },
  {
    id: 'ds-gn',
    category: 'Divisional Secretariat',
    code: 'GN / BR / Land',
    title: { si: 'ග්‍රාම නිලධාරී / ව්‍යාපාර ලියාපදිංචි (BR) / ඉඩම්', en: 'GN Character, Business Reg (BR) & Land Folios', ta: 'கிராம சேவகர், வணிகப் பதிவு & காணி' },
    agency: 'Gov.lk / Divisional Secretariat',
    phone: '1919',
    url: 'https://www.gov.lk/',
    printNote: 'Always carry original NIC and utility bill for address proof.',
    docs: ['NIC & Birth Certificate', 'Electricity/Water bill (proof of address)', 'Deed/Survey plan copy (for land folio)', 'GS residence confirmation letter'],
  },
];

export default function GovFormsHubTool() {
  const { lang } = useApp();
  const [search, setSearch] = useState('');
  const [checked, setChecked] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sl_gov_forms_checks_v1') || '{}'); } catch { return {}; }
  });

  const toggleDoc = (key) => {
    const next = { ...checked, [key]: !checked[key] };
    setChecked(next);
    try { localStorage.setItem('sl_gov_forms_checks_v1', JSON.stringify(next)); } catch {}
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return GOV_FORMS_DATA;
    return GOV_FORMS_DATA.filter((f) =>
      `${f.code} ${f.category} ${f.agency} ${f.title.si} ${f.title.en} ${f.title.ta}`.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-text flex items-center gap-2">
              <Landmark className="w-5 h-5 text-primary" />
              <span>{lang === 'si' ? 'ශ්‍රී ලංකා රාජ්‍ය ආයතන අයදුම්පත් මධ්‍යස්ථානය' : lang === 'ta' ? 'இலங்கை அரச விண்ணப்ப மையம்' : 'SL Government Forms Hub'}</span>
            </h3>
            <p className="text-xs text-muted mt-0.5">
              {lang === 'si' ? 'නිල .gov.lk ලින්ක්, A4 Print උපදෙස් සහ Tick කළ හැකි ලියකියවිලි Checklist' : 'Official .gov.lk downloads, A4 print guides & interactive checklists'}
            </p>
          </div>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-elevated border border-border text-xs font-bold text-text hover:border-primary"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Checklist</span>
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'si' ? 'සොයන්න (උදා: Passport, NIC, K-35A, MTA, EPF)...' : 'Search (e.g. Passport, NIC, K-35A, MTA, EPF)...'}
            className="w-full bg-surface-elevated border border-border rounded-2xl pl-9 pr-3 py-2 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((form) => (
          <div key={form.id} className="rounded-3xl bg-surface border border-border p-4 space-y-3 shadow-sm flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-primary/12 text-primary mb-1">
                    {form.code} • {form.category}
                  </span>
                  <h4 className="text-sm font-extrabold text-text">{form.title[lang] || form.title.en}</h4>
                  <p className="text-[11px] text-muted">{form.agency}</p>
                </div>
                <a href={`tel:${form.phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-surface-elevated border border-border text-[10px] font-bold text-text shrink-0">
                  <Phone className="w-3 h-3 text-emerald-500" />
                  <span>{form.phone}</span>
                </a>
              </div>

              <div className="space-y-1 pt-1">
                <div className="text-[10px] font-extrabold uppercase text-muted">Required Documents Checklist</div>
                {form.docs.map((doc, idx) => {
                  const key = `${form.id}-${idx}`;
                  const done = Boolean(checked[key]);
                  return (
                    <button
                      key={key}
                      onClick={() => toggleDoc(key)}
                      className="w-full text-left flex items-center gap-2 rounded-xl bg-surface-elevated px-2.5 py-1.5 text-[11px] hover:bg-primary/5"
                    >
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${done ? 'text-emerald-500' : 'text-muted/40'}`} />
                      <span className={done ? 'line-through text-muted' : 'text-text'}>{doc}</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-[10px] text-muted italic">🖨️ {form.printNote}</p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-border/60">
              <a
                href={form.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold hover:opacity-90"
              >
                <span>{lang === 'si' ? 'නිල අයදුම්පත බාගන්න' : 'Official Download'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {form.extraUrl && (
                <a
                  href={form.extraUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-surface-elevated border border-border text-xs font-bold text-primary hover:border-primary/40"
                >
                  <span>Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
