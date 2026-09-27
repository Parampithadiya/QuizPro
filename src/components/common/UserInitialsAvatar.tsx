import React from 'react';

interface UserInitialsAvatarProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

const COLOR_GRADIENTS = [
  'from-indigo-500 to-purple-600 text-white',
  'from-emerald-500 to-teal-600 text-white',
  'from-amber-500 to-orange-600 text-white',
  'from-rose-500 to-pink-600 text-white',
  'from-blue-500 to-indigo-600 text-white',
  'from-violet-500 to-purple-700 text-white',
  'from-cyan-500 to-blue-600 text-white',
  'from-teal-500 to-emerald-600 text-white'
];

export function getInitials(name: string): string {
  if (!name || typeof name !== 'string') return '?';
  const clean = name.replace(/\(.*?\)/g, '').trim(); // Remove parenthetical like (Admin)
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getColorForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % COLOR_GRADIENTS.length;
  return COLOR_GRADIENTS[index];
}

export const UserInitialsAvatar: React.FC<UserInitialsAvatarProps> = ({
  name,
  size = 'md',
  className = ''
}) => {
  const initials = getInitials(name);
  const colorGradient = getColorForName(name);

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px] font-bold rounded-lg',
    sm: 'w-8 h-8 text-xs font-bold rounded-xl',
    md: 'w-9 h-9 text-xs sm:text-sm font-extrabold rounded-xl',
    lg: 'w-12 h-12 text-base font-extrabold rounded-2xl',
    xl: 'w-16 h-16 sm:w-18 sm:h-18 text-lg sm:text-xl font-black rounded-2xl',
    '2xl': 'w-20 h-20 sm:w-24 sm:h-24 text-xl sm:text-2xl font-black rounded-3xl'
  };

  return (
    <div
      className={`inline-flex items-center justify-center select-none bg-gradient-to-tr shadow-xs shrink-0 tracking-wider ring-2 ring-white/20 dark:ring-slate-800/40 ${colorGradient} ${sizeClasses[size]} ${className}`}
      title={name}
      aria-label={name}
    >
      {initials}
    </div>
  );
};
