import React, { useState } from 'react';
import { Languages, Copy, Check } from 'lucide-react';

// Practical real-time Singlish -> Sinhala Unicode mapper
const MAP_RULES = [
  ['ndh', 'ඳ'], ['nd', 'ඬ'], ['mb', 'ඹ'], ['nng', 'ඟ'], ['ng', 'ං'],
  ['kha', 'ඛ'], ['gha', 'ඝ'], ['cha', 'ච'], ['jha', 'ඣ'], ['tha', 'ත'],
  ['dha', 'ධ'], ['pha', 'ඵ'], ['bha', 'භ'], ['sha', 'ශ'], ['saa', 'සා'],
  ['aa', 'ා'], ['ae', 'ැ'], ['ee', 'ී'], ['ii', 'ී'], ['oo', 'ූ'], ['uu', 'ූ'],
  ['ko', 'කො'], ['ka', 'ක'], ['ki', 'කි'], ['ku', 'කු'], ['ke', 'කෙ'],
  ['ga', 'ග'], ['gi', 'ගි'], ['gu', 'ගු'], ['ge', 'ගෙ'], ['go', 'ගො'],
  ['ma', 'ම'], ['mi', 'මි'], ['mu', 'මු'], ['me', 'මෙ'], ['mo', 'මො'],
  ['na', 'න'], ['ni', 'නි'], ['nu', 'නු'], ['ne', 'නෙ'], ['no', 'නො'],
  ['pa', 'ප'], ['pi', 'පි'], ['pu', 'පු'], ['pe', 'පෙ'], ['po', 'පො'],
  ['ba', 'බ'], ['bi', 'බි'], ['bu', 'බු'], ['be', 'බෙ'], ['bo', 'බො'],
  ['la', 'ල'], ['li', 'ලි'], ['lu', 'ලු'], ['le', 'ලෙ'], ['lo', 'ලො'],
  ['ra', 'ර'], ['ri', 'රි'], ['ru', 'රු'], ['re', 'රෙ'], ['ro', 'රො'],
  ['sa', 'ස'], ['si', 'සි'], ['su', 'සු'], ['se', 'සෙ'], ['so', 'සො'],
  ['ta', 'ට'], ['ti', 'ටි'], ['tu', 'ටු'], ['te', 'ටෙ'], ['to', 'ටො'],
  ['da', 'ද'], ['di', 'දි'], ['du', 'දු'], ['de', 'දෙ'], ['do', 'දො'],
  ['va', 'ව'], ['wa', 'ව'], ['vi', 'වි'], ['wi', 'වි'], ['vu', 'වු'],
  ['ya', 'ය'], ['yi', 'යි'], ['yu', 'යු'], ['ye', 'යෙ'], ['yo', 'යො'],
  ['ha', 'හ'], ['hi', 'හි'], ['hu', 'හු'], ['he', 'හෙ'], ['ho', 'හො'],
  ['ja', 'ජ'], ['a', 'අ'], ['i', 'ඉ'], ['u', 'උ'], ['e', 'එ'], ['o', 'ඔ'],
  ['k', 'ක්'], ['g', 'ග්'], ['m', 'ම්'], ['n', 'න්'], ['p', 'ප්'],
  ['b', 'බ්'], ['l', 'ල්'], ['r', 'ර්'], ['s', 'ස්'], ['t', 'ට්'],
  ['d', 'ද්'], ['v', 'ව්'], ['w', 'ව්'], ['y', 'යි'], ['h', 'හ්'],
];

function convertSinglish(input = '') {
  let out = input;
  for (const [en, si] of MAP_RULES) {
    out = out.split(en).join(si);
  }
  return out;
}

export default function SinglishTool() {
  const [input, setInput] = useState('mama lankawe innawa');
  const [copied, setCopied] = useState(false);
  const unicode = convertSinglish(input);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(unicode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="rounded-3xl bg-surface border border-border p-5 space-y-4 shadow-sm">
      <div>
        <h3 className="text-base font-extrabold text-text flex items-center gap-2">
          <Languages className="w-5 h-5 text-primary" />
          <span>සිංග්ලිෂ් → සිංහල යුනිකෝඩ් පරිවර්තකය (Singlish Converter)</span>
        </h3>
        <p className="text-xs text-muted mt-0.5">Type in English letters (Singlish) to convert instantly to Sinhala Unicode</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-text">Singlish Input</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. ayubowan, mama lankawe..."
            className="w-full min-h-[140px] rounded-2xl bg-surface-elevated border border-border p-3 text-sm text-text focus:outline-none focus:border-primary resize-y"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-text">Sinhala Unicode Output</label>
            <button onClick={handleCopy} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/12 text-primary text-[11px] font-bold">
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
          <textarea
            readOnly
            value={unicode}
            className="w-full min-h-[140px] rounded-2xl bg-surface-elevated border border-border p-3 text-sm text-text font-medium resize-y"
          />
        </div>
      </div>
    </div>
  );
}
