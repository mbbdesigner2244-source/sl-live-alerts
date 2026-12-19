import React, { useEffect, useState } from 'react';
import { X, MessageSquare, Send, CheckCircle2, Clock, Database } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  subscribeComments,
  postComment,
  getRemainingCooldownSeconds,
  isFirestoreLive,
} from '../services/firebaseService';
import { formatTimeAgo } from '../utils/geo';

export default function CommentsModal() {
  const { commentsTarget, setCommentsTarget, t, lang } = useApp();
  const [comments, setComments] = useState([]);
  const [liveSync, setLiveSync] = useState(isFirestoreLive());
  const [name, setName] = useState(() => localStorage.getItem('sl_last_commenter') || '');
  const [message, setMessage] = useState('');
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!commentsTarget?.id) return;
    setCooldown(getRemainingCooldownSeconds());
    const unsub = subscribeComments(commentsTarget.id, (rows, isLive) => {
      setComments(rows);
      setLiveSync(isLive);
    });
    return () => unsub?.();
  }, [commentsTarget?.id]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown(getRemainingCooldownSeconds()), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  if (!commentsTarget) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setPosting(true);
    try {
      const entry = await postComment(commentsTarget.id, name, message);
      localStorage.setItem('sl_last_commenter', entry.name);
      if (!liveSync) {
        setComments((prev) => [entry, ...prev]);
      }
      setMessage('');
      setCooldown(getRemainingCooldownSeconds());
    } catch (err) {
      if (err.message === 'COOLDOWN') {
        setCooldown(err.waitSeconds || 15);
      } else {
        setError(t.community.validationError);
      }
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-surface border border-border rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 border-b border-border bg-surface-elevated/60">
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-text flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-primary shrink-0" />
              <span>{t.community.comments} ({comments.length})</span>
            </h3>
            {commentsTarget.title && (
              <p className="text-[11px] text-muted truncate mt-0.5">{commentsTarget.title}</p>
            )}
          </div>
          <button
            onClick={() => setCommentsTarget(null)}
            className="p-1.5 rounded-xl bg-surface border border-border text-muted hover:text-text shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 min-h-[180px]">
          <div className="flex items-center justify-between text-[10px] font-semibold text-muted pb-1">
            <span>{t.community.addComment}</span>
            <span className="inline-flex items-center gap-1">
              <Database className="w-3 h-3 text-primary" />
              {liveSync ? 'Firebase Live Sync' : 'Local Fallback (No Firebase Keys)'}
            </span>
          </div>

          {comments.length === 0 ? (
            <div className="rounded-2xl bg-surface-elevated border border-border p-6 text-center text-xs text-muted">
              {t.community.noComments}
            </div>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="rounded-2xl bg-surface-elevated border border-border/70 p-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-primary inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {c.name}
                  </span>
                  <span className="text-[10px] text-muted">{formatTimeAgo(c.createdAt, lang)}</span>
                </div>
                <p className="text-text leading-relaxed break-words">{c.message}</p>
              </div>
            ))
          )}
        </div>

        {/* Composer */}
        <form onSubmit={handleSubmit} className="p-3.5 border-t border-border bg-surface space-y-2">
          <input
            type="text"
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.community.namePlaceholder}
            className="w-full bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
          />
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={280}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.community.messagePlaceholder}
              className="flex-1 bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={posting || cooldown > 0}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold disabled:opacity-50 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t.community.postComment}</span>
            </button>
          </div>
          {(error || cooldown > 0) && (
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-danger font-semibold">{error}</span>
              {cooldown > 0 && (
                <span className="text-muted flex items-center gap-1">
                  <Clock className="w-3 h-3 text-warning" />
                  {t.community.cooldown.replace('{s}', cooldown)}
                </span>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
