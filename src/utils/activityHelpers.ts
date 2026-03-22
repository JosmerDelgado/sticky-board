/**
 * Utility helpers for computing the activity timeline display state.
 */
import { ActivityEvent, StickyNote, UsersMap } from '@/services/types';

const RECENT_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Returns true when the note was created or last updated within the last 5 minutes.
 * Used to apply the animated ring highlight on both the board and the timeline.
 *
 * @param note - The sticky note to check.
 * @param now - Current timestamp (injectable for testability; defaults to Date.now()).
 */
export function isRecentNote(note: StickyNote, now = Date.now()): boolean {
  const created = new Date(note.createdAt).getTime();
  const updated = new Date(note.updatedAt).getTime();
  return now - created < RECENT_THRESHOLD_MS || now - updated < RECENT_THRESHOLD_MS;
}

/**
 * Converts an ISO 8601 timestamp to a human-readable relative string.
 * Examples: "just now", "2 min ago", "1 hr ago", "3 days ago".
 *
 * @param iso - ISO 8601 string.
 * @param now - Current timestamp (injectable for testability; defaults to Date.now()).
 */
export function relativeTime(iso: string, now = Date.now()): string {
  const diffMs = now - new Date(iso).getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hr ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`;
}

/**
 * Builds the human-readable action text shown in the activity timeline.
 * Example: "Ana added a note"
 *
 * @param event - The activity event.
 * @param users - UsersMap to resolve actor IDs to display names.
 */
export function buildActionText(event: ActivityEvent, users: UsersMap): string {
  const actor = users[event.actor]?.name ?? event.actor;
  switch (event.type) {
    case 'created':
      return `${actor} added a note`;
    case 'edited':
      return `${actor} edited a note`;
    case 'deleted':
      return `${actor} deleted a note`;
  }
}

/**
 * Truncates a string to a given length, appending "…" if truncated.
 *
 * @param text - Input string.
 * @param maxLen - Maximum character count before truncation.
 */
export function truncate(text: string, maxLen = 60): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen)}…`;
}
