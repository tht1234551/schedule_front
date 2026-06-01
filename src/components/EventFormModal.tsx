import React, { useState, useEffect } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Event, Visibility } from '@/types';
import { useAuth } from '@/context/AuthContext';

interface EventFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: Omit<Event, 'id'>) => void;
  initialDate?: string;
  editEvent?: Event;
  groupId?: string;
}

const VISIBILITY_OPTIONS: { value: Visibility; label: string; description: string }[] = [
  { value: 'public', label: '전체 공개', description: '모든 사람이 일정을 볼 수 있습니다.' },
  { value: 'private', label: '나만 보기', description: '나만 일정을 볼 수 있습니다.' },
  { value: 'busy-only', label: '바쁨 표시', description: '일정 제목은 숨기고 "바쁨"으로 표시됩니다.' },
];

export function EventFormModal({
  isOpen,
  onClose,
  onSave,
  initialDate,
  editEvent,
  groupId,
}: EventFormModalProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('public');
  const [color, setColor] = useState('#3b82f6');

  useEffect(() => {
    if (editEvent) {
      setTitle(editEvent.title);
      setDate(editEvent.date);
      setEndDate(editEvent.endDate || editEvent.date);
      setStartTime(editEvent.startTime || '');
      setEndTime(editEvent.endTime || '');
      setDescription(editEvent.description || '');
      setVisibility(editEvent.visibility);
      setColor(editEvent.color || '#3b82f6');
    } else {
      setTitle('');
      setDate(initialDate || '');
      setEndDate(initialDate || '');
      setStartTime('');
      setEndTime('');
      setDescription('');
      setVisibility('public');
      setColor('#3b82f6');
    }
  }, [editEvent, initialDate, isOpen]);

  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    if (!endDate || endDate < newDate) setEndDate(newDate);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date) return;
    if (endDate && endDate < date) return;

    if (!user) return;

    onSave({
      title,
      date,
      endDate: endDate || undefined,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      description: description || undefined,
      visibility,
      color,
      userId: user.id,
      groupId: groupId ?? editEvent?.groupId,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{editEvent ? '일정 수정' : '새 일정 추가'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">제목</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="일정 제목을 입력하세요"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date">시작일자</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="endDate">종료일자</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  min={date || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="startTime">시작 시간</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="endTime">종료 시간</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-[1fr_auto] gap-4 items-end">
              <div className="grid gap-2">
                <Label htmlFor="visibility">공개 범위</Label>
                <Select value={visibility} onValueChange={(value) => setVisibility(value as Visibility)}>
                  <SelectTrigger>
                    <SelectValue placeholder="공개 범위 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {VISIBILITY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex flex-col text-left">
                          <span className="font-medium">{opt.label}</span>
                          <span className="text-xs text-muted-foreground">{opt.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="color">색상</Label>
                <Input
                  id="color"
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-12 p-1 h-9"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">설명</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="일정 상세 설명을 입력하세요"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button type="submit">{editEvent ? '수정' : '저장'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
