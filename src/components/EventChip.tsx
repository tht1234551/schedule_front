import type { Event } from '@/types';
import { cn } from '@/lib/utils';
import { Lock } from 'lucide-react';

interface EventChipProps {
  event: Event;
  onClick?: (event: Event) => void;
  currentUserId?: string;
}

export function EventChip({ event, onClick, currentUserId = 'user-1' }: EventChipProps) {
  const isOwner = event.userId === currentUserId;
  const isPrivate = event.visibility === 'private';
  const isBusyOnly = event.visibility === 'busy-only';

  // 나만 보기 일정이면서 내가 주인이 아닌 경우 (이론상 여기에 오면 안되지만 안전장치)
  if (isPrivate && !isOwner) {
    return null;
  }

  // 바쁨 표시 일정이면서 내가 주인이 아닌 경우
  const displayTitle = (isBusyOnly && !isOwner) ? '바쁨' : event.title;
  const showLockIcon = isPrivate || (isBusyOnly && !isOwner);

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(event);
      }}
      className={cn(
        "w-full text-left px-1.5 py-0.5 rounded text-[10px] truncate mb-0.5 flex items-center gap-1 transition-colors hover:opacity-80",
      )}
      style={{
        backgroundColor: event.color + '20', // 12% opacity
        color: event.color,
        borderLeft: `2px solid ${event.color}`
      }}
    >
      {showLockIcon && <Lock size={10} />}
      <span className="truncate">{displayTitle}</span>
      {event.startTime && (
        <span className="ml-auto opacity-60 text-[8px] shrink-0">
          {event.startTime}
        </span>
      )}
    </button>
  );
}
