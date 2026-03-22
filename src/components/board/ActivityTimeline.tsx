'use client';

/**
 * Activity timeline — collapsible sidebar (desktop) / bottom drawer (mobile).
 * Shows newest events at the top. Announces new activity via a toast when collapsed.
 */
import { useState } from 'react';
import { ActivityEvent, UsersMap } from '@/services/types';
import { buildActionText, relativeTime, truncate } from '@/utils/activityHelpers';
import { Avatar } from '@/components/ui/Avatar';

interface ActivityTimelineProps {
  activity: ActivityEvent[];
  users: UsersMap;
  onNoteHover?: (noteId: string) => void;
  onNoteLeave?: () => void;
}

const eventBadgeClass: Record<ActivityEvent['type'], string> = {
  created: 'bg-emerald-100 text-emerald-700',
  edited: 'bg-sky-100 text-sky-700',
  deleted: 'bg-red-100 text-red-700',
};

const eventBadgeLabel: Record<ActivityEvent['type'], string> = {
  created: 'Added',
  edited: 'Edited',
  deleted: 'Deleted',
};

/**
 * @param activity - Activity events, newest first (sorted by the service).
 * @param users - UsersMap for resolving actor IDs to display names.
 * @param onNoteHover - Called with the noteId when the user hovers an event row.
 * @param onNoteLeave - Called when the user stops hovering an event row.
 */
export function ActivityTimeline({
  activity,
  users,
  onNoteHover,
  onNoteLeave,
}: ActivityTimelineProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      aria-label="Activity timeline"
      className={[
        'flex flex-col border-l border-gray-200 bg-white transition-all duration-200',
        collapsed ? 'w-12' : 'w-80',
      ].join(' ')}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-3 py-3">
        {!collapsed && <h2 className="text-sm font-semibold text-gray-700">Activity</h2>}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand activity timeline' : 'Collapse activity timeline'}
          aria-expanded={!collapsed}
          className="ml-auto rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <svg
            aria-hidden="true"
            className={`h-4 w-4 transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Events list */}
      {!collapsed && (
        <ol
          aria-label="Activity events"
          className="flex-1 divide-y divide-gray-100 overflow-y-auto"
        >
          {activity.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-gray-400">No activity yet.</li>
          )}
          {activity.map((event) => {
            const actor = users[event.actor];
            const actorName = actor?.name ?? event.actor;
            return (
              <li
                key={event.id}
                className="px-4 py-3 transition-colors duration-100 hover:bg-gray-50"
                onMouseEnter={() => event.type !== 'deleted' && onNoteHover?.(event.noteId)}
                onMouseLeave={() => onNoteLeave?.()}
              >
                <div className="flex items-start gap-3">
                  <Avatar name={actorName} avatarUrl={actor?.avatarUrl} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-gray-800">
                        {buildActionText(event, users)}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-xs font-medium ${eventBadgeClass[event.type]}`}
                      >
                        {eventBadgeLabel[event.type]}
                      </span>
                    </div>
                    {event.type !== 'deleted' && (
                      <p className="mt-0.5 line-clamp-2 text-xs italic text-gray-500">
                        "{truncate(event.noteSnapshot.text, 60)}"
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-400">{relativeTime(event.timestamp)}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </aside>
  );
}
