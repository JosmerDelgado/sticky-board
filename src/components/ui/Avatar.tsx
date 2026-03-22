'use client';

/**
 * User avatar — displays initials when no avatarUrl is provided.
 * Uses a deterministic color derived from the user ID for visual variety.
 */

interface AvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md';
  className?: string;
}

const AVATAR_COLORS = [
  'bg-violet-500',
  'bg-sky-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-indigo-500',
];

function colorForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

const sizeClasses = {
  sm: 'h-6 w-6 text-xs',
  md: 'h-8 w-8 text-sm',
};

/**
 * @param name - User display name, used to generate initials and fallback color.
 * @param avatarUrl - Optional image URL.
 * @param size - 'sm' (24px) or 'md' (32px).
 */
export function Avatar({ name, avatarUrl, size = 'md', className = '' }: AvatarProps) {
  const base = `inline-flex items-center justify-center rounded-full font-semibold text-white select-none flex-shrink-0 ${sizeClasses[size]} ${className}`;

  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={name}
        className={`${base} object-cover`}
        width={size === 'sm' ? 24 : 32}
        height={size === 'sm' ? 24 : 32}
      />
    );
  }

  return (
    <span className={`${base} ${colorForName(name)}`} aria-hidden="true" title={name}>
      {initials(name)}
    </span>
  );
}
