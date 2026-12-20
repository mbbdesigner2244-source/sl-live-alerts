import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { FileSignature, Download, Printer } from 'lucide-react';

const TEMPLATES = [
  { id: 'cover', name: 'Job Application / Cover Letter' },
  { id: 'leave', name: 'Leave Request Letter' },
  { id: 'resign', name: 'Resignation Letter' },
  { id: 'gn', name: 'Grama Niladhari / Gov Request' },
  { id: 'bank', name: 'Bank Letter' },
];

export default function OfficialLetterTool() {
  const printRef = useRef(null);
  const [tpl, setTpl] = useState('cover');
  const [senderName, setSenderName] = useState('');
  const [senderAddr, setSenderAddr] = useState('');
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const today = new Date().toLocaleDateString('en-GB');

  const downloadPdf = async () => {
    if (!printRef.current) return;
    const canvas = await html2canvas(printRef.current, { scale: 2, backgroundColor: '#ffffff', width: 794, height: 1123, windowWidth: 794 });
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);
    pdf.save(`${(subject || tpl).replace(/\s+/g, '_')}_Letter.pdf`);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-surface border border-border p-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <FileSignature className="w-5 h-5 text-primary" />
          <span>Official Letter Generator (A4 Print / PDF)</span>
        </h3>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-surface-elevated border border-border text-xs font-bold text-text"><Printer className="w-3.5 h-3.5" /> Print</button>
          <button onClick={downloadPdf} className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"><Download className="w-3.5 h-3.5" /> A4 PDF</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="rounded-3xl bg-surface border border-border p-4 space-y-3 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-text">Letter Type</label>
            <select value={tpl} onChange={(e) => setTpl(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 font-bold text-text">
              {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div className="space-y-1"><label className="font-bold text-text">Your Name</label><input value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder="e.g. Kasun Perera" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" /></div>
          <div className="space-y-1"><label className="font-bold text-text">Your Address & Phone</label><textarea value={senderAddr} onChange={(e) => setSenderAddr(e.target.value)} placeholder="Address, City, Phone" className="w-full min-h-[64px] bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" /></div>
          <div className="space-y-1"><label className="font-bold text-text">To (Recipient / Authority)</label><textarea value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="e.g. The Manager, ABC Company, Colombo" className="w-full min-h-[64px] bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" /></div>
          <div className="space-y-1"><label className="font-bold text-text">Subject</label><input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Application for the post of..." className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" /></div>
          <div className="space-y-1"><label className="font-bold text-text">Letter Body</label><textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your letter paragraphs here..." className="w-full min-h-[130px] bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" /></div>
        </div>

        {/* Fixed A4 Preview */}
        <div className="rounded-2xl border border-border bg-white overflow-x-auto shadow-lg">
          <div ref={printRef} style={{ width: '794px', minHeight: '1123px', padding: '56px 64px', boxSizing: 'border-box', backgroundColor: '#fff', color: '#0f172a', fontFamily: 'Inter, "Noto Sans Sinhala", serif', fontSize: '14px', lineHeight: 1.7 }}>
            <div style={{ textAlign: 'right', whiteSpace: 'pre-line', marginBottom: '28px' }}>
              <div style={{ fontWeight: 700 }}>{senderName || 'Your Name'}</div>
              <div>{senderAddr || 'Your Address'}</div>
              <div style={{ marginTop: '8px' }}>Date: {today}</div>
            </div>
            <div style={{ whiteSpace: 'pre-line', marginBottom: '24px' }}>{recipient || 'Recipient Title & Address'}</div>
            <div style={{ fontWeight: 800, textDecoration: 'underline', marginBottom: '20px' }}>{subject || 'Subject Line'}</div>
            <div style={{ whiteSpace: 'pre-line', marginBottom: '40px' }}>{body || 'Dear Sir / Madam,\n\nWrite your official letter message here...'}</div>
            <div>Yours faithfully,</div>
            <div style={{ marginTop: '36px', fontWeight: 700 }}>{senderName || 'Your Signature & Name'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
