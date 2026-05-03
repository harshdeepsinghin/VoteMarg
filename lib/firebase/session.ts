/**
 * Firebase Session Management
 * Persists and restores user election profile to/from Firestore.
 * Uses anonymous auth so no PII is required.
 */

import {
  doc, getDoc, setDoc, updateDoc, serverTimestamp, collection
} from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import { db, auth } from './client';
import { UserProfile, defaultProfile } from '../election/stateMachine';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isAI: boolean;
  sourceUrl?: string;
}

export interface UserSession {
  uid: string;
  profile: UserProfile;
  chatHistory: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Sign in anonymously and return the user.
 * If already signed in, returns the current user.
 */
export async function ensureAuth(): Promise<User> {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async user => {
      unsubscribe();
      if (user) {
        resolve(user);
      } else {
        try {
          const result = await signInAnonymously(auth);
          resolve(result.user);
        } catch (err) {
          reject(err);
        }
      }
    });
  });
}

/**
 * Load session from Firestore. Creates a new one if not found.
 */
export async function loadSession(uid: string): Promise<UserSession> {
  const ref = doc(db, 'sessions', uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const data = snap.data();
    return {
      uid,
      profile: data.profile as UserProfile,
      chatHistory: (data.chatHistory ?? []).map((m: ChatMessage) => ({
        ...m,
        timestamp: m.timestamp,
      })),
      createdAt: data.createdAt?.toDate() ?? new Date(),
      updatedAt: data.updatedAt?.toDate() ?? new Date(),
    };
  }

  // Create new session
  const newSession: Omit<UserSession, 'createdAt' | 'updatedAt'> & { createdAt: ReturnType<typeof serverTimestamp>, updatedAt: ReturnType<typeof serverTimestamp> } = {
    uid,
    profile: defaultProfile(),
    chatHistory: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(ref, newSession);

  return {
    uid,
    profile: defaultProfile(),
    chatHistory: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Save profile updates to Firestore.
 */
export async function saveProfile(uid: string, profile: UserProfile): Promise<void> {
  const ref = doc(db, 'sessions', uid);
  await updateDoc(ref, {
    profile,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Append a chat message to the session history.
 */
export async function appendChatMessage(uid: string, message: ChatMessage): Promise<void> {
  const session = await loadSession(uid);
  const history = [...session.chatHistory, message].slice(-50); // cap at 50 messages
  const ref = doc(db, 'sessions', uid);
  await updateDoc(ref, {
    chatHistory: history,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Mark a timeline step as completed.
 * Stored as a separate field in Firestore, not on UserProfile.
 */
export async function markStepCompleted(uid: string, stepId: string): Promise<void> {
  const ref = doc(db, 'sessions', uid);
  const snap = await getDoc(ref);
  const existing: string[] = snap.exists() ? (snap.data().completedStepIds ?? []) : [];
  const completed = Array.from(new Set([...existing, stepId]));
  await updateDoc(ref, { completedStepIds: completed, updatedAt: serverTimestamp() });
}
