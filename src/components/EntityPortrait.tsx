import { useState } from 'react';
import { Landmark } from 'lucide-react';
import { MathEntity } from '../types/chronicle';
import { PORTRAIT_MAP } from '../data/portraits';

interface EntityPortraitProps {
  entity: MathEntity;
  size: 'xs' | 'sm' | 'md' | 'lg';
  accentColor: string;
}

function getInitials(entity: MathEntity): string {
  const ko = entity.nameKo.replace(/\s*\(.*?\)\s*/g, '').trim();
  const parts = ko.split(/\s+/);
  if (parts.length >= 2) {
    return parts[parts.length - 1].slice(0, 2);
  }
  return ko.slice(0, 2);
}

export function EntityPortrait({
  entity,
  size,
  accentColor,
}: EntityPortraitProps) {
  const [failed, setFailed] = useState(false);
  const portrait = PORTRAIT_MAP[entity.id];
  const src = entity.imageUrl ?? portrait?.url;

  const sizeClass = `portrait portrait-${size} ${
    entity.type === 'civilization' ? 'portrait-civilization' : ''
  }`;

  if (!src || failed) {
    return (
      <span
        className={`${sizeClass} portrait-fallback`}
        style={{ borderColor: accentColor, color: accentColor }}
        aria-hidden="true"
      >
        {entity.type === 'civilization' ? (
          <Landmark size={size === 'xs' ? 12 : size === 'sm' ? 14 : 22} />
        ) : (
          <span>{getInitials(entity)}</span>
        )}
      </span>
    );
  }

  return (
    <span
      className={sizeClass}
      style={{ borderColor: accentColor }}
      title={portrait?.caption ?? entity.nameKo}
    >
      <img
        src={src}
        alt={`${entity.nameKo} 초상 또는 대표 사료`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
