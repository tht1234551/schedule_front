import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, X } from 'lucide-react';

interface PollCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, candidateDates: string[]) => void;
}

export const PollCreateModal = ({ isOpen, onClose, onSave }: PollCreateModalProps) => {
  const [title, setTitle] = useState('');
  const [dates, setDates] = useState<string[]>([]);
  const [dateInput, setDateInput] = useState('');

  const handleAddDate = () => {
    if (!dateInput || dates.includes(dateInput)) return;
    setDates((prev) => [...prev].concat(dateInput).sort());
    setDateInput('');
  };

  const handleRemoveDate = (date: string) => {
    setDates((prev) => prev.filter((d) => d !== date));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || dates.length < 2) return;
    onSave(title.trim(), dates);
    resetAndClose();
  };

  const resetAndClose = () => {
    setTitle('');
    setDates([]);
    setDateInput('');
    onClose();
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    const dow = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    return `${d.getMonth() + 1}월 ${d.getDate()}일 (${dow})`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && resetAndClose()}>
      <DialogContent className="sm:max-w-[420px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>새 투표 만들기</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="pollTitle">투표 제목</Label>
              <Input
                id="pollTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 4월 회식 날짜 투표"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label>후보 날짜 (2개 이상)</Label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleAddDate}
                  disabled={!dateInput || dates.includes(dateInput)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {dates.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {dates.map((date) => (
                  <span
                    key={date}
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-700"
                  >
                    {formatDate(date)}
                    <button
                      type="button"
                      onClick={() => handleRemoveDate(date)}
                      className="ml-0.5 hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={resetAndClose}>
              취소
            </Button>
            <Button type="submit" disabled={!title.trim() || dates.length < 2}>
              만들기
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
