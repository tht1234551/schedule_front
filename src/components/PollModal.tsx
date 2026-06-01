import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Check, X, Minus, Crown } from 'lucide-react';
import type { VotePoll, Member } from '@/types';

type VoteStatus = 'available' | 'unavailable' | 'maybe';

interface PollModalProps {
  isOpen: boolean;
  onClose: () => void;
  poll: VotePoll;
  members: Member[];
  currentUserId: string;
  onSubmit: (selections: { date: string; status: VoteStatus }[]) => void;
}

const STATUS_CONFIG: Record<VoteStatus, { icon: typeof Check; label: string; className: string }> = {
  available: { icon: Check, label: 'O', className: 'bg-green-100 text-green-700 border-green-300' },
  unavailable: { icon: X, label: 'X', className: 'bg-red-100 text-red-700 border-red-300' },
  maybe: { icon: Minus, label: '?', className: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
};

const CYCLE: VoteStatus[] = ['available', 'unavailable', 'maybe'];

export const PollModal = ({
  isOpen,
  onClose,
  poll,
  members,
  currentUserId,
  onSubmit,
}: PollModalProps) => {
  const myResponse = poll.responses.find((r) => r.userId === currentUserId);

  const [selections, setSelections] = useState<Record<string, VoteStatus>>(() => {
    const init: Record<string, VoteStatus> = {};
    for (const date of poll.candidateDates) {
      const existing = myResponse?.selections.find((s) => s.date === date);
      init[date] = existing?.status ?? 'available';
    }
    return init;
  });

  const handleToggle = (date: string) => {
    setSelections((prev) => {
      const current = prev[date];
      const nextIndex = (CYCLE.indexOf(current) + 1) % CYCLE.length;
      return { ...prev, [date]: CYCLE[nextIndex] };
    });
  };

  const handleSubmit = () => {
    const result = poll.candidateDates.map((date) => ({
      date,
      status: selections[date],
    }));
    onSubmit(result);
    onClose();
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    const dow = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    return `${d.getMonth() + 1}/${d.getDate()} (${dow})`;
  };

  const getMemberName = (userId: string) => {
    return members.find((m) => m.id === userId)?.name ?? userId;
  };

  // 날짜별 집계
  const tally = poll.candidateDates.map((date) => {
    let available = 0;
    let maybe = 0;
    for (const r of poll.responses) {
      const sel = r.selections.find((s) => s.date === date);
      if (sel?.status === 'available') available++;
      if (sel?.status === 'maybe') maybe++;
    }
    return { date, available, maybe, score: available * 2 + maybe };
  });
  const maxScore = Math.max(...tally.map((t) => t.score), 0);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[520px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{poll.title}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            셀을 클릭하여 O(가능) / X(불가) / ?(미정) 을 선택하세요
          </p>
        </DialogHeader>

        <div className="overflow-x-auto py-2">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-2 py-1.5 text-left text-xs font-medium text-gray-500">
                  멤버
                </th>
                {poll.candidateDates.map((date) => {
                  const t = tally.find((x) => x.date === date)!;
                  const isBest = t.score === maxScore && maxScore > 0;
                  return (
                    <th
                      key={date}
                      className={cn(
                        'px-2 py-1.5 text-center text-xs font-medium',
                        isBest ? 'text-indigo-600' : 'text-gray-500',
                      )}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        {isBest && <Crown className="h-3 w-3" />}
                        {formatDate(date)}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {/* 다른 멤버들의 응답 (읽기 전용) */}
              {poll.responses
                .filter((r) => r.userId !== currentUserId)
                .map((response) => (
                  <tr key={response.userId} className="border-t border-gray-100">
                    <td className="px-2 py-1.5 text-gray-700">
                      {getMemberName(response.userId)}
                    </td>
                    {poll.candidateDates.map((date) => {
                      const sel = response.selections.find((s) => s.date === date);
                      const status = sel?.status ?? 'unavailable';
                      const config = STATUS_CONFIG[status];
                      const Icon = config.icon;
                      return (
                        <td key={date} className="px-2 py-1.5 text-center">
                          <span
                            className={cn(
                              'inline-flex h-7 w-7 items-center justify-center rounded-md border',
                              config.className,
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}

              {/* 내 응답 (편집 가능) */}
              <tr className="border-t-2 border-indigo-200 bg-indigo-50/30">
                <td className="px-2 py-1.5 font-medium text-indigo-700">나</td>
                {poll.candidateDates.map((date) => {
                  const status = selections[date];
                  const config = STATUS_CONFIG[status];
                  const Icon = config.icon;
                  return (
                    <td key={date} className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggle(date)}
                        className={cn(
                          'inline-flex h-8 w-8 items-center justify-center rounded-md border-2 transition-colors',
                          config.className,
                          'hover:opacity-80 cursor-pointer',
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>

            {/* 집계 */}
            <tfoot>
              <tr className="border-t border-gray-200">
                <td className="px-2 py-2 text-xs font-semibold text-gray-500">집계</td>
                {tally.map((t) => {
                  const isBest = t.score === maxScore && maxScore > 0;
                  return (
                    <td
                      key={t.date}
                      className={cn(
                        'px-2 py-2 text-center text-xs',
                        isBest && 'font-bold text-indigo-600',
                      )}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        <span className="text-green-600">O {t.available}</span>
                        <span className="text-yellow-600">? {t.maybe}</span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            취소
          </Button>
          <Button onClick={handleSubmit}>응답 제출</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
