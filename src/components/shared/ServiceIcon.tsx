import React from 'react';
import * as Icons from 'lucide-react';

interface ServiceIconProps {
  iconName?: string | null;
  className?: string;
}

export function ServiceIcon({ iconName, className = 'w-6 h-6 text-accent' }: ServiceIconProps) {
  if (!iconName) {
    return <Icons.Sparkles className={className} />;
  }

  const trimmed = iconName.trim();

  // Check for direct Lucide Icon match
  const IconComponent = (Icons as Record<string, any>)[trimmed];
  if (IconComponent && typeof IconComponent === 'object') {
    return <IconComponent className={className} />;
  }

  // Case insensitive match for common icon names
  const lower = trimmed.toLowerCase();
  const foundKey = Object.keys(Icons).find((k) => k.toLowerCase() === lower);
  if (foundKey) {
    const FoundIcon = (Icons as Record<string, any>)[foundKey];
    if (FoundIcon) {
      return <FoundIcon className={className} />;
    }
  }

  // If it's a short emoji or character (e.g. ✦ or ◌)
  if (trimmed.length <= 2) {
    return <span className="text-accent text-lg font-bold select-none">{trimmed}</span>;
  }

  // Default fallback
  return <Icons.Sparkles className={className} />;
}
