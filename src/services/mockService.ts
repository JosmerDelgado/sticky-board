/**
 * In-memory mock service — simulates a stateful backend for the sticky notes board.
 * All mutations persist for the entire browser session via module-level variables.
 * The interface mirrors a REST API contract so swapping to a real backend requires
 * only changing this file, not the stores or components.
 */
import { ActivityEvent, CreateNotePayload, StickyNote, UpdateNotePayload, UsersMap } from './types';

/** Simulates network latency to make async behaviour realistic during development. */
const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const randomDelay = () => delay(150 + Math.random() * 150);

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

const seedUsers: UsersMap = {
  user_1: { id: 'user_1', name: 'Ana Rivera' },
  user_2: { id: 'user_2', name: 'Carlos Méndez' },
  user_3: { id: 'user_3', name: 'Maria Chen' },
  user_4: { id: 'user_4', name: 'Jordan Lee' },
};

const now = new Date();
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000).toISOString();

let notes: StickyNote[] = [
  {
    id: 'note_1',
    text: 'Login flow is confusing — users are dropping off at the password step.',
    x: 40,
    y: 60,
    author: 'user_1',
    color: 'yellow',
    createdAt: minutesAgo(120),
    updatedAt: minutesAgo(120),
  },
  {
    id: 'note_2',
    text: "We need a dark mode. Half the team works late and it's blinding.",
    x: 320,
    y: 60,
    author: 'user_2',
    color: 'blue',
    createdAt: minutesAgo(100),
    updatedAt: minutesAgo(90),
  },
  {
    id: 'note_3',
    text: 'The onboarding checklist improves activation by 34% based on A/B test.',
    x: 600,
    y: 60,
    author: 'user_3',
    color: 'green',
    createdAt: minutesAgo(80),
    updatedAt: minutesAgo(80),
  },
  {
    id: 'note_4',
    text: 'Notification bell icon is too small on mobile — minimum 44×44px tap target.',
    x: 880,
    y: 60,
    author: 'user_4',
    color: 'pink',
    createdAt: minutesAgo(70),
    updatedAt: minutesAgo(70),
  },
  {
    id: 'note_5',
    text: 'Consider adding keyboard shortcuts for power users — Notion style.',
    x: 40,
    y: 280,
    author: 'user_1',
    color: 'orange',
    createdAt: minutesAgo(60),
    updatedAt: minutesAgo(55),
  },
  {
    id: 'note_6',
    text: 'Search bar should support fuzzy matching. Exact match frustrates users.',
    x: 320,
    y: 280,
    author: 'user_2',
    color: 'purple',
    createdAt: minutesAgo(50),
    updatedAt: minutesAgo(50),
  },
  {
    id: 'note_7',
    text: 'Analytics dashboard needs a CSV export. Requested by 5 enterprise clients.',
    x: 600,
    y: 280,
    author: 'user_3',
    color: 'yellow',
    createdAt: minutesAgo(45),
    updatedAt: minutesAgo(45),
  },
  {
    id: 'note_8',
    text: 'SSO integration is a blocker for the Acme deal. Security team needs SAML 2.0.',
    x: 880,
    y: 280,
    author: 'user_4',
    color: 'blue',
    createdAt: minutesAgo(40),
    updatedAt: minutesAgo(38),
  },
  {
    id: 'note_9',
    text: 'Performance: dashboard loads in 6 seconds on 3G. Target is under 2 seconds.',
    x: 40,
    y: 500,
    author: 'user_1',
    color: 'green',
    createdAt: minutesAgo(35),
    updatedAt: minutesAgo(35),
  },
  {
    id: 'note_10',
    text: 'Profile page needs avatar cropping tool. Uploaded images look stretched.',
    x: 320,
    y: 500,
    author: 'user_2',
    color: 'pink',
    createdAt: minutesAgo(25),
    updatedAt: minutesAgo(25),
  },
  {
    id: 'note_11',
    text: 'Add undo/redo for note edits — accidental deletions are killing user trust.',
    x: 600,
    y: 500,
    author: 'user_3',
    color: 'orange',
    createdAt: minutesAgo(15),
    updatedAt: minutesAgo(15),
  },
  {
    id: 'note_12',
    text: 'Guest access flow should not require email — friction is too high for demos.',
    x: 880,
    y: 500,
    author: 'user_4',
    color: 'purple',
    createdAt: minutesAgo(3),
    updatedAt: minutesAgo(3),
  },
];

let activityLog: ActivityEvent[] = notes.map((note) => ({
  id: `act_seed_${note.id}`,
  type: 'created' as const,
  noteId: note.id,
  noteSnapshot: { ...note },
  timestamp: note.createdAt,
  actor: note.author,
}));

let users: UsersMap = { ...seedUsers };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeActivityId() {
  return `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function appendActivity(event: Omit<ActivityEvent, 'id' | 'timestamp'>): void {
  activityLog = [
    ...activityLog,
    {
      ...event,
      id: makeActivityId(),
      timestamp: new Date().toISOString(),
    },
  ];
}

// ---------------------------------------------------------------------------
// Exported service functions
// ---------------------------------------------------------------------------

/** Returns all sticky notes in the current session. */
export async function getNotes(): Promise<StickyNote[]> {
  await randomDelay();
  return [...notes];
}

/** Returns the users map (id → User). Fetched once and held in the board store. */
export async function getUsers(): Promise<UsersMap> {
  await randomDelay();
  return { ...users };
}

/**
 * Creates a new sticky note, appends a 'created' activity event, and returns
 * the persisted note with generated id, createdAt, and updatedAt fields.
 */
export async function createNote(payload: CreateNotePayload): Promise<StickyNote> {
  await randomDelay();
  const timestamp = new Date().toISOString();
  const newNote: StickyNote = {
    ...payload,
    id: `note_${Date.now()}`,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  notes = [...notes, newNote];
  appendActivity({
    type: 'created',
    noteId: newNote.id,
    noteSnapshot: { ...newNote },
    actor: newNote.author,
  });
  return { ...newNote };
}

/**
 * Updates the specified fields of an existing note. Always refreshes updatedAt.
 * Throws if the note ID is not found.
 */
export async function updateNote(id: string, payload: UpdateNotePayload): Promise<StickyNote> {
  await randomDelay();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) throw new Error(`Note "${id}" not found`);

  const updated: StickyNote = {
    ...notes[index],
    ...payload,
    updatedAt: new Date().toISOString(),
  };
  notes = notes.map((n) => (n.id === id ? updated : n));
  appendActivity({
    type: 'edited',
    noteId: id,
    noteSnapshot: { ...updated },
    actor: updated.author,
  });
  return { ...updated };
}

/**
 * Deletes a note by ID. Appends a 'deleted' activity event with the last known snapshot.
 * Throws if the note ID is not found.
 */
export async function deleteNote(id: string): Promise<void> {
  await randomDelay();
  const note = notes.find((n) => n.id === id);
  if (!note) throw new Error(`Note "${id}" not found`);
  notes = notes.filter((n) => n.id !== id);
  appendActivity({ type: 'deleted', noteId: id, noteSnapshot: { ...note }, actor: note.author });
}

/** Returns all activity events, newest first. */
export async function getActivity(): Promise<ActivityEvent[]> {
  await randomDelay();
  return [...activityLog].reverse();
}
