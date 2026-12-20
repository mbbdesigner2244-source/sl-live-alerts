import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, X, Send, Loader2, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ButtonSnowCap } from './SnowCap';

export default function AiAssistant({ contextSummary = '' }) {
  const { aiState, openAiWithPrompt, closeAi, lang } = useApp();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text:
        lang === 'ta'
          ? 'வணக்கம்! SL Live Alerts, வானிலை, விலைகள், விளையாட்டு அல்லது சமையல் குறிப்புகள் பற்றி என்னிடம் எதுவும் கேளுங்கள்.'
          : lang === 'en'
          ? 'Hi! Ask me anything about live Sri Lanka alerts, weather, rates, sports scores, recipes, or search the web.'
          : 'ආයුබෝවන්! ශ්‍රී ලංකාවේ Alerts, කාලගුණය, මිල ගණන්, ක්‍රීඩා, ඉවුම් පිහුම් හෝ අන්තර්ජාලයේ ඕනෑම ප්‍රශ්නයක් මගෙන් අහන්න.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (aiState.open && aiState.initialPrompt) {
      setInput(aiState.initialPrompt);
    }
  }, [aiState.open, aiState.initialPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend) => {
    const clean = String(textToSend ?? input).trim();
    if (!clean || loading) return;

    const nextHistory = [...messages, { role: 'user', text: clean }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          lang,
          context: contextSummary,
          history: nextHistory.slice(-6),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply || 'Unable to respond right now.',
          sources: data.sources || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            lang === 'en'
              ? 'AI Assistant runs via Cloudflare Pages Functions (`/api/ai-chat`) with GEMINI_API_KEY configured on Cloudflare Pages.'
              : 'AI Assistant ක්‍රියාත්මක වන්නේ Cloudflare Pages Functions (`/api/ai-chat`) මඟිනි. Cloudflare Pages හි `GEMINI_API_KEY` සැකසූ විට මෙය සජීවීව පිළිතුරු ලබා දේ.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickChips =
    lang === 'en'
      ? ['Today weather summary', 'Latest petrol & gas price', 'Quick Sri Lankan dinner idea']
      : ['අද කාලගුණ තත්ත්වය?', 'අද පෙට්‍රල් & ගෑස් මිල?', 'කොත්තු හදන හැටි කියන්න'];

  return (
    <>
      {/* Compact Circular Floating AI Button at Bottom-Right */}
      {!aiState.open && (
        <button
          onClick={() => openAiWithPrompt('')}
          aria-label="Open AI Assistant"
          title="SL Live AI Assistant"
          className="snow-cap-btn fixed bottom-4 right-3 z-40 w-12 h-12 rounded-full bg-gradient-to-br from-teal-600 to-sky-600 text-white shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform ring-2 ring-white/20"
        >
          <ButtonSnowCap round />
          <Sparkles className="w-5 h-5" />
        </button>
      )}

      {/* Slide-up Chat Drawer */}
      {aiState.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center sm:justify-end sm:p-5">
          <div className="bg-surface border border-border rounded-t-3xl sm:rounded-3xl w-full sm:w-[400px] h-[82vh] sm:h-[580px] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-teal-600 to-sky-600 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <div>
                  <div className="text-sm font-extrabold leading-none">SL Live AI Assistant</div>
                  <div className="text-[10px] opacity-85 mt-0.5">Gemini • DeepSeek • Smart Fallback</div>
                </div>
              </div>
              <button onClick={closeAi} className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                      m.role === 'user'
                        ? 'bg-primary text-primary-fg font-medium'
                        : 'bg-surface-elevated text-text border border-border'
                    }`}
                  >
                    {m.text}
                    {m.sources?.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-border/60 space-y-1">
                        {m.sources.map((s, si) => (
                          <a
                            key={si}
                            href={s.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[10px] text-primary hover:underline truncate"
                          >
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">{s.title}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl px-3.5 py-2.5 bg-surface-elevated border border-border text-xs text-muted inline-flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                    <span>Searching & thinking...</span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  onClick={() => sendMessage(chip)}
                  className="px-2.5 py-1 rounded-full bg-surface-elevated border border-border text-[10px] font-bold text-muted hover:text-primary whitespace-nowrap shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 border-t border-border bg-surface flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={lang === 'en' ? 'Ask anything...' : 'ඕනෑම ප්‍රශ්නයක් අහන්න...'}
                className="flex-1 bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 rounded-xl bg-primary text-primary-fg disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
