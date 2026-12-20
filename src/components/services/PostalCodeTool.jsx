import React, { useMemo, useState } from 'react';
import { Mail, Search, Copy, Check } from 'lucide-react';

const POSTAL_CODES = [
  ['Colombo 01 (Fort)', '00100', 'Colombo'], ['Colombo 02 (Slave Island)', '00200', 'Colombo'], ['Colombo 03 (Kollupitiya)', '00300', 'Colombo'],
  ['Colombo 04 (Bambalapitiya)', '00400', 'Colombo'], ['Colombo 05 (Havelock Town)', '00500', 'Colombo'], ['Colombo 06 (Wellawatte)', '00600', 'Colombo'],
  ['Colombo 07 (Cinnamon Gardens)', '00700', 'Colombo'], ['Colombo 08 (Borella)', '00800', 'Colombo'], ['Colombo 09 (Dematagoda)', '00900', 'Colombo'],
  ['Colombo 10 (Maradana)', '01000', 'Colombo'], ['Colombo 11 (Pettah)', '01100', 'Colombo'], ['Colombo 12 (Hulftsdorp)', '01200', 'Colombo'],
  ['Colombo 13 (Kotahena)', '01300', 'Colombo'], ['Dehiwala', '10350', 'Colombo'], ['Mount Lavinia', '10370', 'Colombo'],
  ['Nugegoda', '10250', 'Colombo'], ['Maharagama', '10280', 'Colombo'], ['Kotte / Rajagiriya', '10100', 'Colombo'],
  ['Battaramulla', '10120', 'Colombo'], ['Malabe', '10115', 'Colombo'], ['Kaduwela', '10640', 'Colombo'],
  ['Homagama', '10200', 'Colombo'], ['Piliyandala', '10300', 'Colombo'], ['Moratuwa', '10400', 'Colombo'],
  ['Gampaha', '11000', 'Gampaha'], ['Negombo', '11500', 'Gampaha'], ['Katunayake', '11450', 'Gampaha'],
  ['Ja-Ela', '11350', 'Gampaha'], ['Wattala', '11300', 'Gampaha'], ['Kelaniya', '11600', 'Gampaha'],
  ['Kiribathgoda', '11600', 'Gampaha'], ['Kadawatha', '11850', 'Gampaha'], ['Minuwangoda', '11550', 'Gampaha'],
  ['Kalutara', '12000', 'Kalutara'], ['Panadura', '12500', 'Kalutara'], ['Horana', '12400', 'Kalutara'], ['Matugama', '12100', 'Kalutara'],
  ['Kandy', '20000', 'Kandy'], ['Peradeniya', '20400', 'Kandy'], ['Gampola', '20500', 'Kandy'], ['Katugastota', '20800', 'Kandy'],
  ['Matale', '21000', 'Matale'], ['Dambulla', '21100', 'Matale'], ['Sigiriya', '21120', 'Matale'],
  ['Nuwara Eliya', '22200', 'Nuwara Eliya'], ['Hatton', '22000', 'Nuwara Eliya'], ['Talawakele', '22100', 'Nuwara Eliya'],
  ['Galle', '80000', 'Galle'], ['Ambalangoda', '80300', 'Galle'], ['Hikkaduwa', '80240', 'Galle'], ['Elpitiya', '80400', 'Galle'],
  ['Matara', '81000', 'Matara'], ['Weligama', '81700', 'Matara'], ['Akuressa', '81400', 'Matara'],
  ['Hambantota', '82000', 'Hambantota'], ['Tangalle', '82200', 'Hambantota'], ['Tissamaharama', '82600', 'Hambantota'],
  ['Jaffna', '40000', 'Jaffna'], ['Point Pedro', '40500', 'Jaffna'], ['Chavakachcheri', '40500', 'Jaffna'],
  ['Kilinochchi', '44000', 'Kilinochchi'], ['Mannar', '41000', 'Mannar'], ['Vavuniya', '43000', 'Vavuniya'], ['Mullaitivu', '42000', 'Mullaitivu'],
  ['Batticaloa', '30000', 'Batticaloa'], ['Kattankudy', '30100', 'Batticaloa'],
  ['Ampara', '32000', 'Ampara'], ['Kalmunai', '32300', 'Ampara'], ['Akkaraipattu', '32400', 'Ampara'],
  ['Trincomalee', '31000', 'Trincomalee'], ['Kantale', '31300', 'Trincomalee'],
  ['Kurunegala', '60000', 'Kurunegala'], ['Kuliyapitiya', '60200', 'Kurunegala'], ['Narammala', '60100', 'Kurunegala'], ['Mawathagama', '60060', 'Kurunegala'],
  ['Puttalam', '61300', 'Puttalam'], ['Chilaw', '61000', 'Puttalam'], ['Wennappuwa', '61170', 'Puttalam'],
  ['Anuradhapura', '50000', 'Anuradhapura'], ['Kekirawa', '50100', 'Anuradhapura'], ['Medawachchiya', '50500', 'Anuradhapura'], ['Mihintale', '50300', 'Anuradhapura'], ['Shrawasthipura', '50042', 'Anuradhapura'],
  ['Polonnaruwa', '51000', 'Polonnaruwa'], ['Kaduruwela', '51000', 'Polonnaruwa'], ['Hingurakgoda', '51400', 'Polonnaruwa'],
  ['Badulla', '90000', 'Badulla'], ['Bandarawela', '90100', 'Badulla'], ['Ella', '90090', 'Badulla'], ['Mahiyanganaya', '90700', 'Badulla'],
  ['Moneragala', '91000', 'Moneragala'], ['Wellawaya', '91200', 'Moneragala'], ['Kataragama', '91400', 'Moneragala'],
  ['Ratnapura', '70000', 'Ratnapura'], ['Embilipitiya', '70200', 'Ratnapura'], ['Balangoda', '70100', 'Ratnapura'],
  ['Kegalle', '71000', 'Kegalle'], ['Mawanella', '71500', 'Kegalle'], ['Warakapola', '71600', 'Kegalle'],
];

export default function PostalCodeTool() {
  const [q, setQ] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return POSTAL_CODES;
    return POSTAL_CODES.filter(([city, code, dist]) => `${city} ${code} ${dist}`.toLowerCase().includes(query));
  }, [q]);

  const copy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(''), 1500);
    } catch {}
  };

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <h3 className="text-base font-extrabold text-text flex items-center gap-2">
        <Mail className="w-5 h-5 text-sky-500" />
        <span>SL Postal Code Finder (දිස්ත්‍රික්ක 25)</span>
      </h3>
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search city, district or code (e.g. Anuradhapura, 50000)..." className="w-full bg-surface-elevated border border-border rounded-2xl pl-9 pr-3 py-2 text-xs text-text focus:outline-none focus:border-primary" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-[380px] overflow-y-auto pr-1">
        {filtered.map(([city, code, dist]) => (
          <button key={`${city}-${code}`} onClick={() => copy(code)} className="flex items-center justify-between gap-2 rounded-2xl bg-surface-elevated border border-border px-3 py-2 text-left hover:border-primary/40">
            <div className="min-w-0"><div className="text-xs font-bold text-text truncate">{city}</div><div className="text-[10px] text-muted">{dist}</div></div>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-black text-primary shrink-0">
              {code} {copiedCode === code ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3 opacity-60" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
