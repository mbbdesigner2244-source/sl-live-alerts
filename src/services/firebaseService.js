// Community Reactions, Comments & Votes service
// Uses Firebase Firestore when VITE_FIREBASE_* env vars are configured.
// Automatically falls back to localStorage with zero errors when unconfigured.

import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  doc,
  getDoc,
  setDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  limit,
  increment,
  serverTimestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let db = null;
if (isFirebaseConfigured) {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (err) {
    console.warn('Firebase init failed; using localStorage fallback:', err);
    db = null;
  }
}

export const isFirestoreLive = () => Boolean(db);

const LS_REACTIONS = 'sl_alerts_reactions_v1';
const LS_COMMENTS = 'sl_alerts_comments_v1';
const LS_VOTES = 'sl_alerts_votes_v1';
const LS_USER_REACTIONS = 'sl_alerts_user_reacted_v1';
const LS_USER_VOTES = 'sl_alerts_user_voted_v1';
const LS_LAST_COMMENT_TS = 'sl_alerts_last_comment_ts';

export const COMMENT_COOLDOWN_MS = 15000; // 15-second client rate limit

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

// Seed realistic initial counts so cards feel alive on first load
function defaultEngagement(itemId) {
  let hash = 0;
  for (let i = 0; i < itemId.length; i++) hash = (hash * 31 + itemId.charCodeAt(i)) % 97;
  return {
    reactions: {
      '👍': 3 + (hash % 11),
      '⚠️': 1 + (hash % 7),
      '🙏': 2 + (hash % 9),
      '🔥': hash % 5,
    },
    votes: {
      active: 2 + (hash % 8),
      resolved: hash % 3,
    },
  };
}

function sanitizeText(str, maxLen) {
  return String(str || '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

// --- Reactions ---
export async function getItemEngagement(itemId) {
  const seed = defaultEngagement(itemId);
  if (db) {
    try {
      const ref = doc(db, 'engagement', itemId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        return {
          reactions: { ...seed.reactions, ...(data.reactions || {}) },
          votes: { ...seed.votes, ...(data.votes || {}) },
        };
      }
      return seed;
    } catch {
      // fall through to localStorage
    }
  }
  const allReactions = readJson(LS_REACTIONS, {});
  const allVotes = readJson(LS_VOTES, {});
  return {
    reactions: allReactions[itemId] || seed.reactions,
    votes: allVotes[itemId] || seed.votes,
  };
}

export function getUserReactions(itemId) {
  return readJson(LS_USER_REACTIONS, {})[itemId] || [];
}

export function getUserVote(itemId) {
  return readJson(LS_USER_VOTES, {})[itemId] || null;
}

export async function toggleReaction(itemId, emoji) {
  const userMap = readJson(LS_USER_REACTIONS, {});
  const activeList = userMap[itemId] || [];
  const already = activeList.includes(emoji);
  const delta = already ? -1 : 1;

  userMap[itemId] = already ? activeList.filter((e) => e !== emoji) : [...activeList, emoji];
  writeJson(LS_USER_REACTIONS, userMap);

  const current = await getItemEngagement(itemId);
  const nextReactions = {
    ...current.reactions,
    [emoji]: Math.max(0, (current.reactions[emoji] || 0) + delta),
  };

  const allReactions = readJson(LS_REACTIONS, {});
  allReactions[itemId] = nextReactions;
  writeJson(LS_REACTIONS, allReactions);

  if (db) {
    try {
      const ref = doc(db, 'engagement', itemId);
      await setDoc(
        ref,
        { reactions: { [emoji]: increment(delta) } },
        { merge: true }
      );
    } catch {
      // localStorage already updated
    }
  }
  return { reactions: nextReactions, userReacted: userMap[itemId] };
}

export async function submitVote(itemId, type) {
  // type: 'active' | 'resolved'
  const userVotes = readJson(LS_USER_VOTES, {});
  const prev = userVotes[itemId] || null;
  if (prev === type) {
    const current = await getItemEngagement(itemId);
    return { votes: current.votes, userVote: prev };
  }

  userVotes[itemId] = type;
  writeJson(LS_USER_VOTES, userVotes);

  const current = await getItemEngagement(itemId);
  const nextVotes = { ...current.votes };
  nextVotes[type] = (nextVotes[type] || 0) + 1;
  if (prev) nextVotes[prev] = Math.max(0, (nextVotes[prev] || 0) - 1);

  const allVotes = readJson(LS_VOTES, {});
  allVotes[itemId] = nextVotes;
  writeJson(LS_VOTES, allVotes);

  if (db) {
    try {
      const ref = doc(db, 'engagement', itemId);
      const patch = { votes: { [type]: increment(1) } };
      if (prev) patch.votes[prev] = increment(-1);
      await setDoc(ref, patch, { merge: true });
    } catch {
      // fallback already saved
    }
  }
  return { votes: nextVotes, userVote: type };
}

// --- Comments ---
export function subscribeComments(itemId, callback) {
  if (db) {
    try {
      const col = collection(db, 'comments', itemId, 'entries');
      const q = query(col, orderBy('createdAtMs', 'desc'), limit(60));
      return onSnapshot(
        q,
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          callback(rows, true);
        },
        () => {
          const all = readJson(LS_COMMENTS, {});
          callback(all[itemId] || [], false);
        }
      );
    } catch {
      // fall through
    }
  }
  const all = readJson(LS_COMMENTS, {});
  callback(all[itemId] || [], false);
  return () => {};
}

export async function getComments(itemId) {
  if (db) {
    try {
      const col = collection(db, 'comments', itemId, 'entries');
      const q = query(col, orderBy('createdAtMs', 'desc'), limit(40));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch {
      // fallback to localStorage
    }
  }
  const all = readJson(LS_COMMENTS, {});
  return all[itemId] || [];
}

export function getRemainingCooldownSeconds() {
  const last = Number(localStorage.getItem(LS_LAST_COMMENT_TS) || 0);
  const remaining = Math.ceil((last + COMMENT_COOLDOWN_MS - Date.now()) / 1000);
  return Math.max(0, remaining);
}

export async function postComment(itemId, rawName, rawMessage) {
  const name = sanitizeText(rawName, 40);
  const message = sanitizeText(rawMessage, 280);
  if (!name || !message) {
    throw new Error('VALIDATION');
  }
  const wait = getRemainingCooldownSeconds();
  if (wait > 0) {
    const err = new Error('COOLDOWN');
    err.waitSeconds = wait;
    throw err;
  }

  const entry = {
    id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    message,
    createdAt: new Date().toISOString(),
    createdAtMs: Date.now(),
  };

  localStorage.setItem(LS_LAST_COMMENT_TS, String(Date.now()));

  if (db) {
    try {
      const col = collection(db, 'comments', itemId, 'entries');
      const docRef = await addDoc(col, {
        name: entry.name,
        message: entry.message,
        createdAt: entry.createdAt,
        createdAtMs: entry.createdAtMs,
        serverTime: serverTimestamp(),
      });
      entry.id = docRef.id;
      return entry;
    } catch {
      // fallback below
    }
  }

  const all = readJson(LS_COMMENTS, {});
  const list = all[itemId] || [];
  all[itemId] = [entry, ...list].slice(0, 50);
  writeJson(LS_COMMENTS, all);
  return entry;
}
