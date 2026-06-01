import { ChevronLeft, ChevronRight, Plus, Clock, Lock, Calendar, Vote } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { eventService } from "./services/eventService";
import { pollService } from "./services/pollService";
import type { Event, VotePoll } from "./types";
import { EventFormModal } from "./components/EventFormModal";
import { EventDetailModal } from "./components/EventDetailModal";
import { PollCreateModal } from "./components/PollCreateModal";
import { PollModal } from "./components/PollModal";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
const KO_DAY = ["일", "월", "화", "수", "목", "금", "토"];

// /calendar/:id 의 id가 "group-{numericId}" 형식이면 그룹 캘린더
const parseGroupId = (calendarId?: string): string | null => {
  if (!calendarId) return null;
  const m = calendarId.match(/^group-(\d+)$/);
  return m ? m[1] : null;
};

function Calender() {
  const { id: calendarId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const currentUserId = user?.id ?? '';
  const groupId = parseGroupId(calendarId);
  const isGroupCalendar = groupId !== null;

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [selectType, setSelectType] = useState("month");

  const [events, setEvents] = useState<Event[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const [polls, setPolls] = useState<VotePoll[]>([]);
  const [isPollCreateOpen, setIsPollCreateOpen] = useState(false);
  const [activePoll, setActivePoll] = useState<VotePoll | null>(null);

  const fetchEvents = async () => {
    if (!currentUserId) return;
    try {
      const data = isGroupCalendar
        ? await eventService.getGroupEventsByMonth(groupId!, year, month)
        : await eventService.getPersonalEventsByMonth(year, month);
      setEvents(data);
    } catch {
      setEvents([]);
    }
  };

  const fetchPolls = async () => {
    if (!isGroupCalendar) return;
    const p = await pollService.getPollsByGroup(groupId!);
    setPolls(p);
  };

  useEffect(() => {
    fetchEvents();
  }, [year, month, currentUserId, calendarId]);

  useEffect(() => {
    fetchPolls();
  }, [calendarId]);

  const handleCreatePoll = async (title: string, candidateDates: string[]) => {
    if (!isGroupCalendar) return;
    await pollService.createPoll({ groupId: groupId!, title, candidateDates });
    fetchPolls();
  };

  const handlePollSubmit = async (
    selections: { date: string; status: 'available' | 'unavailable' | 'maybe' }[],
  ) => {
    if (!activePoll || !currentUserId) return;
    await pollService.submitResponse(activePoll.id, currentUserId, selections);
    fetchPolls();
  };

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const prevLastDate = new Date(year, month, 0).getDate();

  const cells = useMemo(() => {
    return Array.from({ length: 42 }, (_, index) => {
      const dayNumber = index - firstDay + 1;

      if (index < firstDay) {
        const d = prevLastDate - firstDay + index + 1;
        const m = month === 0 ? 12 : month;
        const y = month === 0 ? year - 1 : year;
        return {
          date: d,
          dateStr: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
          currentMonth: false,
        };
      }

      if (dayNumber > lastDate) {
        const d = dayNumber - lastDate;
        const m = month === 11 ? 1 : month + 2;
        const y = month === 11 ? year + 1 : year;
        return {
          date: d,
          dateStr: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
          currentMonth: false,
        };
      }

      return {
        date: dayNumber,
        dateStr: `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNumber).padStart(2, '0')}`,
        currentMonth: true,
      };
    });
  }, [year, month, firstDay, lastDate, prevLastDate]);

  const years = Array.from({ length: 21 }, (_, i) => year - 10 + i);
  const months = Array.from({ length: 12 }, (_, i) => i);

  const handlePrevMonth = () => {
    setMonth((prev) => {
      if (prev === 0) { setYear((y) => y - 1); return 11; }
      return prev - 1;
    });
  };

  const handleNextMonth = () => {
    setMonth((prev) => {
      if (prev === 11) { setYear((y) => y + 1); return 0; }
      return prev + 1;
    });
  };

  const handleDateClick = (dateStr: string) => {
    setSelectedDate(dateStr);
  };

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    setIsDetailOpen(true);
  };

  const handleAddEvent = () => {
    setSelectedEvent(null);
    setIsFormOpen(true);
  };

  const handleSaveEvent = async (eventData: Omit<Event, 'id'>) => {
    if (selectedEvent) {
      await eventService.updateEvent(selectedEvent.id, eventData);
    } else {
      await eventService.createEvent(eventData);
    }
    fetchEvents();
  };

  const handleDeleteEvent = async (id: string) => {
    await eventService.deleteEvent(id);
    fetchEvents();
  };

  // 다일 일정 포함 여부 (YYYY-MM-DD 문자열 사전식 비교)
  const eventOccursOnDate = (e: Event, dateStr: string) => {
    const end = e.endDate ?? e.date;
    return dateStr >= e.date && dateStr <= end;
  };

  const selectedDateEvents = events.filter((e) => eventOccursOnDate(e, selectedDate));

  const selectedDateLabel = (() => {
    const d = new Date(selectedDate + 'T00:00:00');
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const dow = KO_DAY[d.getDay()];
    const isToday = selectedDate === todayStr;
    return `${m}월 ${day}일 (${dow})${isToday ? ' · 오늘' : ''}`;
  })();

  return (
    <div className="flex w-full flex-col">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 active:bg-gray-100"
          >
            <ChevronLeft size={22} />
          </button>

          <Dialog open={calendarModalOpen} onOpenChange={setCalendarModalOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                onClick={() => setSelectType('month')}
                className="px-2 text-xl font-bold text-gray-900 active:opacity-70"
              >
                {year}년 {month + 1}월
              </button>
            </DialogTrigger>

            <DialogContent className="max-w-xs rounded-2xl">
              <div className="grid gap-4">
                <DialogTitle asChild>
                  <button
                    type="button"
                    onClick={() => setSelectType(selectType === 'month' ? 'year' : 'month')}
                    className="text-left text-xl font-bold text-gray-900"
                  >
                    {selectType === 'month' ? `${year}년 ${month + 1}월` : `${year}년`}
                  </button>
                </DialogTitle>

                {selectType === 'month' ? (
                  <div className="grid grid-cols-4 gap-2">
                    {months.map((m) => (
                      <Button
                        key={m}
                        type="button"
                        variant={m === month ? "default" : "outline"}
                        size="sm"
                        onClick={() => { setMonth(m); setCalendarModalOpen(false); }}
                      >
                        {m + 1}월
                      </Button>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto">
                    {years.map((y) => (
                      <Button
                        key={y}
                        type="button"
                        variant={y === year ? "default" : "outline"}
                        size="sm"
                        onClick={() => { setYear(y); setSelectType('month'); }}
                      >
                        {y}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <button
            type="button"
            onClick={handleNextMonth}
            className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 active:bg-gray-100"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {isGroupCalendar && (
            <button
              type="button"
              onClick={() => setIsPollCreateOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm active:bg-amber-600"
              title="투표 만들기"
            >
              <Vote size={18} />
            </button>
          )}
          <button
            type="button"
            onClick={handleAddEvent}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm active:bg-indigo-700"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 border-b border-gray-100">
        {DAY_LABELS.map((day, i) => (
          <div
            key={day}
            className={cn(
              "py-1.5 text-center text-xs font-semibold",
              i === 0 && "text-red-400",
              i === 6 && "text-blue-400",
              i !== 0 && i !== 6 && "text-gray-400",
            )}
          >
            {day}
          </div>
        ))}
      </div>

      {/* 날짜 셀 */}
      <div className="grid grid-cols-7 border-b border-gray-100">
        {cells.map((cell, index) => {
          const dayEvents = events.filter((e) => eventOccursOnDate(e, cell.dateStr));
          const isToday = cell.dateStr === todayStr;
          const isSelected = cell.dateStr === selectedDate;
          const isSunday = index % 7 === 0;
          const isSaturday = index % 7 === 6;
          const overflowCount = dayEvents.length - 2;

          return (
            <div
              key={index}
              onClick={() => handleDateClick(cell.dateStr)}
              className={cn(
                "min-h-[68px] cursor-pointer border-b border-r border-gray-100 p-1 transition-colors active:bg-gray-50",
                index % 7 === 0 && "border-l",
                !cell.currentMonth && "bg-gray-50/60",
                isSelected && !isToday && "bg-indigo-50/50",
              )}
            >
              <div
                className={cn(
                  "mb-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                  isToday && "bg-indigo-600 font-bold text-white",
                  isSelected && !isToday && "bg-indigo-100 font-bold text-indigo-700",
                  !isToday && !isSelected && isSunday && "text-red-400",
                  !isToday && !isSelected && isSaturday && "text-blue-400",
                  !isToday && !isSelected && !isSunday && !isSaturday && "text-gray-700",
                  !cell.currentMonth && "opacity-30",
                )}
              >
                {cell.date}
              </div>

              <div className="flex flex-col gap-px">
                {dayEvents.slice(0, 2).map((event) => (
                  <div
                    key={event.id}
                    className="h-1.5 w-full rounded-full"
                    style={{ backgroundColor: event.color ?? '#6366f1' }}
                  />
                ))}
                {overflowCount > 0 && (
                  <span className="pl-0.5 text-[9px] text-gray-400">+{overflowCount}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 선택된 날짜 일정 패널 */}
      <div className="flex-1 bg-white px-4 pt-4 pb-6">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">{selectedDateLabel}</span>
          <button
            type="button"
            onClick={handleAddEvent}
            className="flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 active:bg-indigo-100"
          >
            <Plus size={13} />
            일정 추가
          </button>
        </div>

        {selectedDateEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-300">
            <Calendar size={36} className="mb-2 opacity-50" />
            <p className="text-sm">등록된 일정이 없어요</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {selectedDateEvents.map((event) => (
              <EventListItem
                key={event.id}
                event={event}
                currentUserId={currentUserId}
                onClick={() => handleEventClick(event)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 투표 목록 (그룹 캘린더, mock) */}
      {isGroupCalendar && polls.length > 0 && (
        <div className="border-t border-gray-100 bg-white px-4 pt-4 pb-6">
          <h3 className="mb-3 text-sm font-semibold text-gray-700">진행 중인 투표</h3>
          <div className="flex flex-col gap-2">
            {polls.map((poll) => {
              const responseCount = poll.responses.length;
              return (
                <button
                  key={poll.id}
                  type="button"
                  onClick={() => setActivePoll(poll)}
                  className="flex w-full items-center gap-3 rounded-xl bg-amber-50 p-3 text-left active:bg-amber-100"
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100">
                    <Vote size={18} className="text-amber-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="truncate text-sm font-medium text-gray-900">
                      {poll.title}
                    </span>
                    <p className="text-xs text-gray-400">
                      {poll.candidateDates.length}개 후보 · {responseCount}명 응답
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <EventFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveEvent}
        initialDate={selectedDate}
        editEvent={selectedEvent || undefined}
        groupId={groupId ?? undefined}
      />

      <EventDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        event={selectedEvent}
        currentUserId={currentUserId}
        onEdit={() => {
          setIsDetailOpen(false);
          setIsFormOpen(true);
        }}
        onDelete={handleDeleteEvent}
      />

      {isGroupCalendar && (
        <>
          <PollCreateModal
            isOpen={isPollCreateOpen}
            onClose={() => setIsPollCreateOpen(false)}
            onSave={handleCreatePoll}
          />
          {activePoll && (
            <PollModal
              isOpen={!!activePoll}
              onClose={() => setActivePoll(null)}
              poll={activePoll}
              members={[]}
              currentUserId={currentUserId}
              onSubmit={handlePollSubmit}
            />
          )}
        </>
      )}
    </div>
  );
}

interface EventListItemProps {
  event: Event;
  onClick: () => void;
  currentUserId: string;
}

const EventListItem = ({ event, onClick, currentUserId }: EventListItemProps) => {
  const isOwner = event.userId === currentUserId;
  const isPrivate = event.visibility === 'private';
  const isBusyOnly = event.visibility === 'busy-only';
  const displayTitle = isBusyOnly && !isOwner ? '바쁨' : event.title;
  const showLockIcon = isPrivate || (isBusyOnly && !isOwner);

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl bg-gray-50 p-3 text-left active:bg-gray-100"
    >
      <div
        className="h-10 w-1 flex-shrink-0 rounded-full"
        style={{ backgroundColor: event.color ?? '#6366f1' }}
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {showLockIcon && (
            <Lock size={11} className="flex-shrink-0 text-gray-400" />
          )}
          <span className="truncate text-sm font-medium text-gray-900">
            {displayTitle}
          </span>
        </div>
        {(event.startTime || event.endTime) && (
          <div className="mt-0.5 flex items-center gap-1 text-xs text-gray-400">
            <Clock size={11} />
            <span>
              {event.startTime ?? '00:00'} ~ {event.endTime ?? '23:59'}
            </span>
          </div>
        )}
      </div>
    </button>
  );
};

export default Calender;