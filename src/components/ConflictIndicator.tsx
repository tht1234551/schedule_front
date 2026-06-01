import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Clock } from 'lucide-react';
import type { Event, Member } from '@/types';

export interface Conflict {
  date: string;
  events: Event[];
}

/** 시간이 겹치는지 확인 */
const isTimeOverlap = (a: Event, b: Event): boolean => {
  const aStart = a.startTime ?? '00:00';
  const aEnd = a.endTime ?? '23:59';
  const bStart = b.startTime ?? '00:00';
  const bEnd = b.endTime ?? '23:59';
  return aStart < bEnd && bStart < aEnd;
};

/** 날짜별 충돌 일정을 감지 */
export const detectConflicts = (events: Event[]): Conflict[] => {
  const byDate = new Map<string, Event[]>();
  for (const e of events) {
    const list = byDate.get(e.date) ?? [];
    list.push(e);
    byDate.set(e.date, list);
  }

  const conflicts: Conflict[] = [];
  for (const [date, dayEvents] of byDate) {
    if (dayEvents.length < 2) continue;

    const conflicting = new Set<Event>();
    for (let i = 0; i < dayEvents.length; i++) {
      for (let j = i + 1; j < dayEvents.length; j++) {
        if (
          dayEvents[i].userId !== dayEvents[j].userId &&
          isTimeOverlap(dayEvents[i], dayEvents[j])
        ) {
          conflicting.add(dayEvents[i]);
          conflicting.add(dayEvents[j]);
        }
      }
    }

    if (conflicting.size > 0) {
      conflicts.push({ date, events: [...conflicting] });
    }
  }

  return conflicts;
};

/** 달력 셀에 표시할 충돌 도트 */
export const ConflictDot = ({ count }: { count: number }) => {
  if (count === 0) return null;
  return (
    <div className="flex items-center gap-0.5 mt-0.5">
      <AlertTriangle className="h-2.5 w-2.5 text-orange-500" />
      <span className="text-[8px] text-orange-500 font-medium">{count}건 충돌</span>
    </div>
  );
};

/** 충돌 상세 모달 */
interface ConflictDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  conflicts: Conflict[];
  members: Member[];
}

export const ConflictDetailModal = ({
  isOpen,
  onClose,
  conflicts,
  members,
}: ConflictDetailModalProps) => {
  const getMemberName = (userId: string) =>
    members.find((m) => m.id === userId)?.name ?? userId;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    const dow = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    return `${d.getMonth() + 1}월 ${d.getDate()}일 (${dow})`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[420px] max-h-[70vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            일정 충돌 감지
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {conflicts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              이번 달에는 충돌하는 일정이 없습니다.
            </p>
          ) : (
            conflicts.map((conflict) => (
              <div key={conflict.date} className="rounded-lg border border-orange-200 bg-orange-50 p-3">
                <h4 className="mb-2 text-sm font-semibold text-orange-800">
                  {formatDate(conflict.date)}
                </h4>
                <div className="flex flex-col gap-1.5">
                  {conflict.events.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center gap-2 rounded-md bg-white px-2.5 py-1.5"
                    >
                      <div
                        className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                        style={{ backgroundColor: event.color ?? '#6366f1' }}
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-medium text-gray-900">
                          {getMemberName(event.userId)}
                        </span>
                        <span className="mx-1 text-xs text-gray-400">·</span>
                        <span className="text-xs text-gray-600">{event.title}</span>
                      </div>
                      {(event.startTime || event.endTime) && (
                        <div className="flex items-center gap-0.5 text-[10px] text-gray-400">
                          <Clock className="h-2.5 w-2.5" />
                          {event.startTime ?? '00:00'}~{event.endTime ?? '23:59'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <Button onClick={onClose} className="w-full">닫기</Button>
      </DialogContent>
    </Dialog>
  );
};
