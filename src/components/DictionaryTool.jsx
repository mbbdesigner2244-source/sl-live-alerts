import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Search,
  ArrowLeftRight,
  Volume2,
  Copy,
  Check,
  History,
  Trash2,
  Loader2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const HISTORY_KEY = 'sl_dict_history_v1';
const LANG_OPTIONS = [
  { id: 'si', label: 'සිංහල', speech: 'si-LK' },
  { id: 'en', label: 'English', speech: 'en-US' },
  { id: 'ta', label: 'தமிழ்', speech: 'ta-IN' },
];

function detectLang(text = '') {
  if (/[\u0D80-\u0DFF]/.test(text)) return 'si';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[a-zA-Z]/.test(text)) return 'en';
  return null;
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

export default function DictionaryTool() {
  const { lang } = useApp();
  const [fromLang, setFromLang] = useState('en');
  const [toLang, setToLang] = useState('si');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState(loadHistory);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 10)));
    } catch {}
  }, [history]);

  const speak = (text, langCode) => {
    if (!text || typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const opt = LANG_OPTIONS.find((l) => l.id === langCode);
      utter.lang = opt?.speech || 'en-US';
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    } catch {}
  };

  const copyText = async (text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleSwap = () => {
    setFromLang(toLang);
    setToLang(fromLang);
  };

  const runSearch = async (rawWord, overrideFrom, overrideTo) => {
    const clean = String(rawWord ?? query).trim();
    if (!clean) return;

    let f = overrideFrom || fromLang;
    let t = overrideTo || toLang;

    // Auto-detect input script so users don't get stuck with wrong pair
    const detected = detectLang(clean);
    if (detected && !overrideFrom && detected !== f) {
      if (detected === t) {
        const prevFrom = f;
        f = detected;
        t = prevFrom;
      } else {
        f = detected;
        t = detected === 'en' ? 'si' : 'en';
      }
      setFromLang(f);
      setToLang(t);
    }

    setLoading(true);
    setErrorMsg('');
    setResult(null);

    try {
      let data = null;
      try {
        const res = await fetch(
          `/api/dictionary?q=${encodeURIComponent(clean)}&from=${encodeURIComponent(f)}&to=${encodeURIComponent(t)}`,
          { cache: 'default' }
        );
        if (res.ok) data = await res.json();
      } catch {}

      // Seamless direct browser fallback if edge worker IP is rate-limited
      if (!data?.translation) {
        let translation = '';
        let alternatives = [];
        let source = '';
        try {
          const gRes = await fetch(
            `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(f)}&tl=${encodeURIComponent(t)}&dt=t&q=${encodeURIComponent(clean)}`
          );
          if (gRes.ok) {
            const gData = await gRes.json();
            if (Array.isArray(gData?.[0])) {
              translation = gData[0].map((p) => (Array.isArray(p) ? p[0] || '' : '')).join('').trim();
              if (translation) source = 'gtx-direct';
            }
          }
        } catch {}

        if (!translation) {
          try {
            const mRes = await fetch(
              `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=${encodeURIComponent(`${f}|${t}`)}`
            );
            if (mRes.ok) {
              const mData = await mRes.json();
              const isBad = (s) => !s || /^\*+$/.test(s) || /^MYMEMORY WARNING/i.test(s);
              const rawMain = String(mData?.responseData?.translatedText || '').trim();
              if (!isBad(rawMain)) {
                translation = rawMain;
                source = 'mymemory-direct';
              }
              if (Array.isArray(mData?.matches)) {
                const seen = new Set(translation ? [translation.toLowerCase()] : []);
                for (const m of mData.matches) {
                  const cand = String(m?.translation || '').trim();
                  if (isBad(cand) || seen.has(cand.toLowerCase()) || cand.length > 120) continue;
                  seen.add(cand.toLowerCase());
                  alternatives.push(cand);
                  if (alternatives.length >= 6) break;
                }
                if (!translation && alternatives.length) {
                  translation = alternatives.shift();
                  source = 'mymemory-direct';
                }
              }
            }
          } catch {}
        }

        if (translation) {
          data = {
            ok: true,
            query: clean,
            from: f,
            to: t,
            translation,
            alternatives,
            source,
            englishDetails: data?.englishDetails || null,
          };
        }
      }

      if (!data?.ok || !data?.translation) {
        throw new Error('empty_result');
      }
      setResult(data);
      setHistory((prev) => {
        const next = [
          { q: clean, from: f, to: t, translation: data.translation, ts: Date.now() },
          ...prev.filter((item) => !(item.q.toLowerCase() === clean.toLowerCase() && item.from === f && item.to === t)),
        ];
        return next.slice(0, 10);
      });
    } catch {
      setErrorMsg(
        lang === 'si'
          ? 'මෙම වචනය සඳහා අර්ථය දැනට සොයාගත නොහැකි විය. නැවත උත්සාහ කරන්න.'
          : lang === 'ta'
          ? 'தற்போது பொருளைக் கண்டறிய முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
          : 'Could not look up that word right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  const fromLabel = LANG_OPTIONS.find((l) => l.id === fromLang)?.label || fromLang;
  const toLabel = LANG_OPTIONS.find((l) => l.id === toLang)?.label || toLang;

  return (
    <div className="w-full space-y-4 pb-8">
      {/* Main Dictionary Card (100% solid opaque, zero backdrop-blur, zero transition-all) */}
      <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-text">
              {lang === 'si'
                ? 'ශබ්දකෝෂය (සිංහල ↔ English ↔ தமிழ்)'
                : lang === 'ta'
                ? 'அகராதி (சிங்களம் ↔ ஆங்கிலம் ↔ தமிழ்)'
                : 'Trilingual Dictionary (Si ↔ En ↔ Ta)'}
            </h3>
            <p className="text-xs text-muted">
              {lang === 'si'
                ? 'වචන අර්ථ, උදාහරණ සහ ශබ්ද උච්චාරණය'
                : lang === 'ta'
                ? 'அர்த்தங்கள், உதாரணங்கள் & உச்சரிப்பு'
                : 'Meanings, English definitions & voice pronunciation'}
            </p>
          </div>
        </div>

        {/* Language Pair Switcher */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <select
            value={fromLang}
            onChange={(e) => {
              const next = e.target.value;
              setFromLang(next);
              if (next === toLang) setToLang(next === 'en' ? 'si' : 'en');
            }}
            aria-label="From language"
            className="w-full min-h-[42px] rounded-2xl bg-surface-elevated border border-border px-3 text-sm font-bold text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap languages"
            className="w-10 h-10 rounded-2xl bg-primary text-primary-fg flex items-center justify-center active:scale-95 shrink-0"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <select
            value={toLang}
            onChange={(e) => {
              const next = e.target.value;
              setToLang(next);
              if (next === fromLang) setFromLang(next === 'en' ? 'si' : 'en');
            }}
            aria-label="To language"
            className="w-full min-h-[42px] rounded-2xl bg-surface-elevated border border-border px-3 text-sm font-bold text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'si'
                  ? 'වචනයක් හෝ කෙටි වාක්‍යයක් ලියන්න...'
                  : lang === 'ta'
                  ? 'சொல் அல்லது குறுந்தொடரை உள்ளிடவும்...'
                  : 'Type a word or short phrase...'
              }
              className="w-full min-h-[46px] rounded-2xl bg-surface-elevated border border-border pl-10 pr-9 py-2.5 text-sm font-medium text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear input"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-surface text-muted hover:text-text flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="min-h-[46px] px-4 sm:px-5 rounded-2xl bg-primary text-primary-fg text-sm font-extrabold disabled:opacity-50 active:scale-95 shrink-0 inline-flex items-center gap-1.5"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{lang === 'si' ? 'සොයන්න' : lang === 'ta' ? 'தேடு' : 'Search'}</span>
          </button>
        </form>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="rounded-3xl bg-rose-500/10 border border-rose-500/30 p-4 text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400">
          {errorMsg}
        </div>
      )}

      {/* Result Card */}
      {result && (
        <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-muted uppercase tracking-wide">
                {fromLabel} → {toLabel}
              </div>
              <div className="text-sm font-bold text-muted mt-1 break-words">{result.query}</div>
              <div className="text-2xl sm:text-3xl font-black text-text mt-1 break-words leading-snug">
                {result.translation}
              </div>
              {result.englishDetails?.phonetic && (
                <div className="text-xs font-mono text-primary mt-1">
                  {result.englishDetails.phonetic}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => speak(result.translation, result.to)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-surface-elevated border border-border text-xs font-bold text-text active:scale-95"
              >
                <Volume2 className="w-4 h-4 text-primary" />
                <span>{lang === 'si' ? 'අසන්න' : lang === 'ta' ? 'கேள்' : 'Listen'}</span>
              </button>
              <button
                type="button"
                onClick={() => copyText(result.translation)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-surface-elevated border border-border text-xs font-bold text-text active:scale-95"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-primary" />}
                <span>
                  {copied
                    ? lang === 'si' ? 'කොපි විය' : 'Copied'
                    : lang === 'si' ? 'කොපි' : 'Copy'}
                </span>
              </button>
            </div>
          </div>

          {Array.isArray(result.alternatives) && result.alternatives.length > 0 && (
            <div className="pt-3 border-t border-border space-y-2">
              <div className="text-[11px] font-bold text-muted uppercase">
                {lang === 'si' ? 'විකල්ප අර්ථ' : lang === 'ta' ? 'மாற்று அர்த்தங்கள்' : 'Alternative Meanings'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.alternatives.map((alt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => copyText(alt)}
                    className="px-3 py-1 rounded-full bg-surface-elevated border border-border text-xs font-bold text-text"
                  >
                    {alt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {result.englishDetails?.meanings?.length > 0 && (
            <div className="pt-3 border-t border-border space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-text">
                  {lang === 'si' ? 'ඉංග්‍රීසි විස්තර සහ උදාහරණ' : 'English Definitions & Examples'}
                </span>
                <button
                  type="button"
                  onClick={() => speak(result.englishDetails.word, 'en')}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-primary"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{result.englishDetails.word}</span>
                </button>
              </div>

              {result.englishDetails.meanings.map((m, idx) => (
                <div key={idx} className="rounded-2xl bg-surface-elevated border border-border p-3 space-y-2">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-primary/12 text-primary text-[10px] font-extrabold uppercase">
                    {m.partOfSpeech}
                  </span>
                  <ul className="space-y-1.5 text-xs text-text leading-relaxed list-disc pl-4">
                    {m.definitions.map((d, di) => (
                      <li key={di}>
                        <span className="font-medium">{d.definition}</span>
                        {d.example && (
                          <div className="text-muted italic mt-0.5">“{d.example}”</div>
                        )}
                      </li>
                    ))}
                  </ul>
                  {m.synonyms?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      <span className="text-[10px] font-bold text-muted mr-1">Synonyms:</span>
                      {m.synonyms.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setQuery(s);
                            runSearch(s, 'en', toLang === 'en' ? 'si' : toLang);
                          }}
                          className="px-2 py-0.5 rounded-full bg-surface border border-border text-[10px] font-bold text-primary"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recent Searches (Private Device-Only localStorage) */}
      {history.length > 0 && (
        <div className="rounded-3xl bg-surface border border-border p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-text">
              <History className="w-4 h-4 text-primary" />
              <span>
                {lang === 'si' ? 'මෑතකදී සෙවූ වචන' : lang === 'ta' ? 'சமீபத்திய தேடல்கள்' : 'Recent Searches'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-500 active:scale-95"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{lang === 'si' ? 'මකන්න' : 'Clear'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {history.map((item, i) => (
              <button
                key={`${item.q}-${item.from}-${item.to}-${i}`}
                type="button"
                onClick={() => {
                  setQuery(item.q);
                  setFromLang(item.from);
                  setToLang(item.to);
                  runSearch(item.q, item.from, item.to);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-elevated border border-border text-xs font-bold text-text active:scale-95"
              >
                <span>{item.q}</span>
                <span className="text-muted">→</span>
                <span className="text-primary truncate max-w-[120px]">{item.translation}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
