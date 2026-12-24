import React from 'react';
import { AVATAR_PRESETS } from '../lib/constants';

interface AvatarProps {
  avatar: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-sm',
  sm: 'h-9 w-9 text-base',
  md: 'h-11 w-11 text-lg',
  lg: 'h-14 w-14 text-2xl',
  xl: 'h-20 w-20 text-3xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  avatar,
  name = 'Student',
  size = 'md',
  className = '',
}) => {
  const isImageUrl =
    avatar?.startsWith('http://') ||
    avatar?.startsWith('https://') ||
    avatar?.startsWith('data:image/');

  if (isImageUrl) {
    return (
      <img
        src={avatar}
        alt={name}
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm ${className}`}
      />
    );
  }

  const preset = AVATAR_PRESETS.find((p) => p.id === avatar) ?? AVATAR_PRESETS[0];

  return (
    <div
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-full bg-gradient-to-br ${preset.gradient} flex items-center justify-center text-white shadow-sm ring-2 ring-white select-none ${className}`}
      aria-label={name}
    >
      <span role="img" aria-hidden="true">
        {preset.emoji}
      </span>
    </div>
  );
};
