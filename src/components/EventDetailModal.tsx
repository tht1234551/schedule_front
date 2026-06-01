import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Event, Visibility } from '@/types';
import { Clock, AlignLeft, Lock, Trash2, Edit2, Users } from 'lucide-react';

interface EventDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event | null;
  onEdit: (event: Event) => void;
  onDelete: (id: string) => void;
  currentUserId?: string;
}

const VISIBILITY_LABELS: Record<Visibility, string> = {
  public: '전체 공개',
  private: '나만 보기',
  'busy-only': '바쁨 표시',
};

export function EventDetailModal({
  isOpen,
  onClose,
  event,
  onEdit,
  onDelete,
  currentUserId = 'user-1',
}: EventDetailModalProps) {
  if (!event) return null;

  const isOwner = event.userId === currentUserId;
  const isBusyOnly = event.visibility === 'busy-only';
  
  // 바쁨 표시이면서 주인이 아닌 경우 정보를 제한적으로 보여줌
  const showTitle = (isBusyOnly && !isOwner) ? '바쁨' : event.title;
  const showDescription = (isBusyOnly && !isOwner) ? null : event.description;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
             <div className="w-3 h-3 rounded-full" style={{ backgroundColor: event.color }} />
             <span className="text-xs text-muted-foreground">{VISIBILITY_LABELS[event.visibility]}</span>
          </div>
          <DialogTitle className="text-xl flex items-center gap-2">
            {(event.visibility === 'private' || (isBusyOnly && !isOwner)) && <Lock size={18} className="text-muted-foreground" />}
            {showTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div className="flex flex-col">
              <span className="font-medium">
                {event.endDate && event.endDate !== event.date
                  ? `${event.date} ~ ${event.endDate}`
                  : event.date}
              </span>
              {(event.startTime || event.endTime) && (
                <span className="text-sm text-muted-foreground">
                  {event.startTime || '00:00'} ~ {event.endTime || '23:59'}
                </span>
              )}
            </div>
          </div>

          {event.groupId && (
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm">그룹 일정</span>
            </div>
          )}

          {showDescription && (
            <div className="flex items-start gap-3">
              <AlignLeft className="w-5 h-5 text-muted-foreground mt-0.5" />
              <p className="text-sm whitespace-pre-wrap">{showDescription}</p>
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-row items-center gap-2 w-full sm:justify-end">
          {isOwner ? (
            <>
              <Button variant="outline" size="sm" onClick={() => onEdit(event)}>
                <Edit2 className="w-4 h-4 mr-2" />
                수정
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => {
                  if (confirm('일정을 삭제하시겠습니까?')) {
                    onDelete(event.id);
                    onClose();
                  }
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                삭제
              </Button>
              <Button size="sm" onClick={onClose}>
                닫기
              </Button>
            </>
          ) : (
            <Button className="w-full" onClick={onClose}>
              닫기
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
