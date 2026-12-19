import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  Share2,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  Send,
  Database,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getItemEngagement,
  getUserReactions,
  getUserVote,
  toggleReaction,
  submitVote,
  getComments,
  postComment,
  getRemainingCooldownSeconds,
  isFirestoreLive,
} from '../services/firebaseService';
import { formatTimeAgo } from '../utils/geo';

const REACTION_EMOJIS = ['👍', '⚠️', '🙏', '🔥'];

export default function EngagementBar({ itemId, shareText, posterPayload, onSmartShare }) {
  const { t, lang, setPosterPayload, setCommentsTarget } = useApp();

  const [engagement, setEngagement] = useState({
    reactions: { '👍': 0, '⚠️': 0, '🙏': 0, '🔥': 0 },
    votes: { active: 0, resolved: 0 },
  });
  const [userReacted, setUserReacted] = useState([]);
  const [userVote, setUserVote] = useState(null);

  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [name, setName] = useState(() => localStorage.getItem('sl_last_commenter') || '');
  const [message, setMessage] = useState('');
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let mounted = true;
    getItemEngagement(itemId).then((data) => {
      if (mounted) setEngagement(data);
    });
    setUserReacted(getUserReactions(itemId));
    setUserVote(getUserVote(itemId));
    return () => {
      mounted = false;
    };
  }, [itemId]);

  useEffect(() => {
    if (!commentsOpen) return;
    getComments(itemId).then(setComments);
    setCooldown(getRemainingCooldownSeconds());
  }, [commentsOpen, itemId]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown(getRemainingCooldownSeconds());
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleReact = async (emoji) => {
    const res = await toggleReaction(itemId, emoji);
    setEngagement((prev) => ({ ...prev, reactions: res.reactions }));
    setUserReacted(res.userReacted);
  };

  const handleVote = async (type) => {
    const res = await submitVote(itemId, type);
    setEngagement((prev) => ({ ...prev, votes: res.votes }));
    setUserVote(res.userVote);
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    setError('');
    setPosting(true);
    try {
      const entry = await postComment(itemId, name, message);
      localStorage.setItem('sl_last_commenter', entry.name);
      setComments((prev) => [entry, ...prev]);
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

  const handleWhatsAppShare = () => {
    const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
    const encoded = encodeURIComponent(`${shareText}\n\n🔗 ${siteUrl}`);
    window.open(`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="pt-3 mt-3 border-t border-border/70 space-y-2.5">
      {/* Community Votes: Still Active / Resolved */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => handleVote('active')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
            userVote === 'active'
              ? 'bg-warning/20 text-warning border-warning'
              : 'bg-surface-elevated text-muted border-border hover:text-text hover:border-warning/50'
          }`}
        >
          <span>✅</span>
          <span>{t.community.stillActive}</span>
          <span className="font-mono opacity-80">({engagement.votes.active})</span>
        </button>

        <button
          onClick={() => handleVote('resolved')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
            userVote === 'resolved'
              ? 'bg-success/20 text-success border-success'
              : 'bg-surface-elevated text-muted border-border hover:text-text hover:border-success/50'
          }`}
        >
          <span>🟢</span>
          <span>{t.community.resolved}</span>
          <span className="font-mono opacity-80">({engagement.votes.resolved})</span>
        </button>
      </div>

      {/* Reactions + Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {REACTION_EMOJIS.map((emoji) => {
            const active = userReacted.includes(emoji);
            return (
              <button
                key={emoji}
                onClick={() => handleReact(emoji)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition-all active:scale-95 ${
                  active
                    ? 'bg-primary/20 text-primary border-primary'
                    : 'bg-surface-elevated text-muted border-border hover:border-primary/40 hover:text-text'
                }`}
              >
                <span>{emoji}</span>
                <span className="font-mono">{engagement.reactions[emoji] || 0}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() =>
              setCommentsTarget({
                id: itemId,
                title: posterPayload?.data?.title
                  ? typeof posterPayload.data.title === 'string'
                    ? posterPayload.data.title
                    : posterPayload.data.title[lang] || posterPayload.data.title.en
                  : posterPayload?.data?.name || '',
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border bg-surface-elevated text-text border-border hover:border-primary/50 transition-all"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{t.community.comments}</span>
          </button>

          <button
            onClick={() => setPosterPayload(posterPayload)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-accent/15 text-accent border border-accent/40 hover:bg-accent/25 transition-all"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{t.community.savePoster}</span>
          </button>

          <button
            onClick={() => (onSmartShare ? onSmartShare() : handleWhatsAppShare())}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#25D366]/15 text-[#16a34a] dark:text-[#22c55e] border border-[#25D366]/35 hover:bg-[#25D366]/25 transition-all"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t.community.shareWhatsApp}</span>
          </button>
        </div>
      </div>

      {/* Expandable Comments Drawer */}
      {commentsOpen && (
        <div className="rounded-xl bg-surface-elevated border border-border p-3 space-y-3 mt-2">
          <div className="flex items-center justify-between text-[10px] font-semibold text-muted">
            <span>{t.community.addComment}</span>
            <span className="inline-flex items-center gap-1">
              <Database className="w-3 h-3 text-primary" />
              {isFirestoreLive() ? t.community.firestoreMode : t.community.localMode}
            </span>
          </div>

          <form onSubmit={handlePostComment} className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.community.namePlaceholder}
                className="bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
              />
              <input
                type="text"
                maxLength={280}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.community.messagePlaceholder}
                className="sm:col-span-2 bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
              />
            </div>

            {error && <p className="text-[11px] text-danger font-semibold">{error}</p>}

            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-muted flex items-center gap-1">
                {cooldown > 0 && (
                  <>
                    <Clock className="w-3 h-3 text-warning" />
                    {t.community.cooldown.replace('{s}', cooldown)}
                  </>
                )}
              </span>
              <button
                type="submit"
                disabled={posting || cooldown > 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-primary text-primary-fg hover:opacity-90 disabled:opacity-50 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.community.postComment}</span>
              </button>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {comments.length === 0 ? (
              <p className="text-[11px] text-muted italic py-2 text-center">
                {t.community.noComments}
              </p>
            ) : (
              comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg bg-surface border border-border/70 px-2.5 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="font-bold text-primary flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {c.name}
                    </span>
                    <span className="text-[10px] text-muted">
                      {formatTimeAgo(c.createdAt, lang)}
                    </span>
                  </div>
                  <p className="text-text leading-relaxed break-words">{c.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
