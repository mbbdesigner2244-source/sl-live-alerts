import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { ReceiptText, Plus, Trash2, Download, Share2 } from 'lucide-react';

export default function InvoiceMakerTool() {
  const ref = useRef(null);
  const [bizName, setBizName] = useState('');
  const [invNo, setInvNo] = useState(`INV-${new Date().getFullYear()}-001`);
  const [customer, setCustomer] = useState('');
  const [taxPct, setTaxPct] = useState(0);
  const [items, setItems] = useState([{ desc: '', qty: 1, price: 0 }]);

  const subtotal = items.reduce((s, x) => s + (Number(x.qty) || 0) * (Number(x.price) || 0), 0);
  const tax = (subtotal * (Number(taxPct) || 0)) / 100;
  const total = subtotal + tax;

  const updateRow = (i, key, val) => setItems((prev) => prev.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));

  const downloadPdf = async () => {
    if (!ref.current) return;
    const canvas = await html2canvas(ref.current, { scale: 2, backgroundColor: '#fff', width: 794, height: 1123, windowWidth: 794 });
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);
    pdf.save(`${invNo}.pdf`);
  };

  const shareWa = () => {
    const lines = items.map((x) => `• ${x.desc || 'Item'} (${x.qty} × Rs.${x.price}) = Rs.${(x.qty * x.price).toLocaleString()}`).join('\n');
    const txt = `🧾 *${bizName || 'Invoice'}* (${invNo})\nCustomer: ${customer || '-'}\n\n${lines}\n\n*TOTAL: Rs. ${total.toLocaleString('en-LK', { minimumFractionDigits: 2 })}*`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-surface border border-border p-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <ReceiptText className="w-5 h-5 text-teal-500" />
          <span>Free Invoice & Quotation Maker (A4 PDF)</span>
        </h3>
        <div className="flex gap-2">
          <button onClick={shareWa} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#25D366] text-black text-xs font-extrabold"><Share2 className="w-3.5 h-3.5" /> WhatsApp</button>
          <button onClick={downloadPdf} className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"><Download className="w-3.5 h-3.5" /> A4 PDF</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="rounded-3xl bg-surface border border-border p-4 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1"><label className="font-bold text-text">Business Name</label><input value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Your Business" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" /></div>
            <div className="space-y-1"><label className="font-bold text-text">Invoice No</label><input value={invNo} onChange={(e) => setInvNo(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text font-mono" /></div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1"><label className="font-bold text-text">Customer Name</label><input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Client Name" className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text" /></div>
            <div className="space-y-1"><label className="font-bold text-text">Tax / VAT (%)</label><input type="number" min="0" max="50" value={taxPct} onChange={(e) => setTaxPct(e.target.value)} className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-text font-mono" /></div>
          </div>
          <div className="space-y-2">
            {items.map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                <input value={row.desc} onChange={(e) => updateRow(idx, 'desc', e.target.value)} placeholder="Item / Service" className="col-span-6 bg-surface-elevated border border-border rounded-lg px-2 py-1.5 text-text" />
                <input type="number" value={row.qty} onChange={(e) => updateRow(idx, 'qty', e.target.value)} className="col-span-2 bg-surface-elevated border border-border rounded-lg px-2 py-1.5 text-text font-mono" />
                <input type="number" value={row.price} onChange={(e) => updateRow(idx, 'price', e.target.value)} placeholder="Price" className="col-span-3 bg-surface-elevated border border-border rounded-lg px-2 py-1.5 text-text font-mono" />
                <button onClick={() => setItems((p) => p.filter((_, i) => i !== idx))} className="col-span-1 text-rose-500 flex justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
            <button onClick={() => setItems((p) => [...p, { desc: '', qty: 1, price: 0 }])} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/12 text-primary font-bold"><Plus className="w-3.5 h-3.5" /> Add Item</button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-white overflow-x-auto shadow-lg">
          <div ref={ref} style={{ width: '794px', minHeight: '1123px', padding: '48px', boxSizing: 'border-box', backgroundColor: '#fff', color: '#0f172a', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '3px solid #0f766e', paddingBottom: '18px', marginBottom: '26px' }}>
              <div><h1 style={{ margin: 0, fontSize: '26px', fontWeight: 900, color: '#0f766e' }}>{bizName || 'YOUR BUSINESS'}</h1><div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Invoice / Quotation</div></div>
              <div style={{ textAlign: 'right', fontSize: '13px' }}><div><strong>{invNo}</strong></div><div>Date: {new Date().toLocaleDateString('en-GB')}</div><div>Bill To: {customer || '—'}</div></div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', marginBottom: '24px' }}>
              <thead><tr style={{ background: '#f1f5f9', textAlign: 'left' }}><th style={{ padding: '10px' }}>Description</th><th style={{ padding: '10px', textAlign: 'right' }}>Qty</th><th style={{ padding: '10px', textAlign: 'right' }}>Unit Price</th><th style={{ padding: '10px', textAlign: 'right' }}>Amount (LKR)</th></tr></thead>
              <tbody>
                {items.map((r, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}><td style={{ padding: '10px' }}>{r.desc || 'Item'}</td><td style={{ padding: '10px', textAlign: 'right' }}>{r.qty}</td><td style={{ padding: '10px', textAlign: 'right' }}>{Number(r.price).toLocaleString()}</td><td style={{ padding: '10px', textAlign: 'right', fontWeight: 700 }}>{((Number(r.qty) || 0) * (Number(r.price) || 0)).toLocaleString()}</td></tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginLeft: 'auto', width: '280px', fontSize: '14px', lineHeight: 2 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal:</span><span>Rs. {subtotal.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tax ({taxPct}%):</span><span>Rs. {tax.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #0f172a', fontWeight: 900, fontSize: '18px', color: '#0f766e', paddingTop: '6px' }}><span>Total:</span><span>Rs. {total.toLocaleString('en-LK', { minimumFractionDigits: 2 })}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
