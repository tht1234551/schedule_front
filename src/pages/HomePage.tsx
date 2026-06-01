import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Calendar, MessageSquare, ChevronRight, Mail, Check, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { CalendarItem, GroupSummary } from '@/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GroupFormModal } from '@/components/GroupFormModal';
import { groupService } from '@/services/groupService';

const GROUP_COLORS = ['#7c3aed', '#059669', '#d97706', '#dc2626', '#2563eb', '#db2777'];

const PERSONAL_CALENDAR: CalendarItem = {
  id: 'personal',
  type: 'personal',
  name: '내 캘린더',
  color: '#4f46e5',
};

const toGroupCalendarItem = (group: GroupSummary, index: number): CalendarItem => ({
  id: `group-${group.id}`,
  type: 'group',
  name: group.name,
  groupId: group.id,
  color: GROUP_COLORS[index % GROUP_COLORS.length],
});

const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [groupCalendars, setGroupCalendars] = useState<CalendarItem[]>([]);
  const [invitations, setInvitations] = useState<GroupSummary[]>([]);
  const [isGroupFormOpen, setIsGroupFormOpen] = useState(false);

  const fetchGroups = async () => {
    const groups = await groupService.getMyGroups();
    setGroupCalendars(groups.map(toGroupCalendarItem));
  };

  const fetchInvitations = async () => {
    try {
      const list = await groupService.getMyInvitations();
      setInvitations(list);
    } catch {
      setInvitations([]);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchGroups();
    fetchInvitations();
  }, [user]);

  const handleCreateGroup = async (name: string, inviteEmails: string[]) => {
    await groupService.createGroup(name, inviteEmails);
    await fetchGroups();
  };

  const handleAccept = async (groupId: string) => {
    await groupService.acceptInvitation(groupId);
    await Promise.all([fetchGroups(), fetchInvitations()]);
  };

  const handleDecline = async (groupId: string) => {
    await groupService.declineInvitation(groupId);
    await fetchInvitations();
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          안녕하세요, {user?.name}님!
        </h1>
        <p className="mt-1 text-gray-500">오늘도 일정을 관리해보세요.</p>
      </div>

      {/* 받은 초대 */}
      {invitations.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-800">
            <Mail className="h-5 w-5 text-amber-500" />
            받은 그룹 초대 ({invitations.length})
          </h2>
          <div className="grid gap-3">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4"
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">{inv.name}</p>
                  <p className="text-xs text-gray-500">에 초대받았어요</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={() => handleAccept(inv.id)}>
                    <Check className="mr-1 h-4 w-4" />
                    수락
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDecline(inv.id)}>
                    <X className="mr-1 h-4 w-4" />
                    거절
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 내 캘린더 */}
      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">내 캘린더</h2>
        <CalendarCard
          item={PERSONAL_CALENDAR}
          onClick={() => navigate(`/calendar/${PERSONAL_CALENDAR.id}`)}
        />
      </section>

      {/* 그룹 캘린더 */}
      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">그룹 캘린더</h2>
          <Button size="sm" onClick={() => setIsGroupFormOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            새 그룹 만들기
          </Button>
        </div>

        {groupCalendars.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 py-12 text-gray-400">
            <Users className="mb-3 h-10 w-10 opacity-40" />
            <p className="text-sm">아직 그룹 캘린더가 없어요.</p>
            <button
              type="button"
              onClick={() => setIsGroupFormOpen(true)}
              className="mt-2 text-sm font-medium text-indigo-600 hover:underline"
            >
              첫 그룹 만들기
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {groupCalendars.map((item) => (
              <CalendarCard
                key={item.id}
                item={item}
                onClick={() => navigate(`/calendar/${item.id}`)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 피드백 게시판 */}
      <section>
        <button
          type="button"
          onClick={() => navigate('/board')}
          className="flex w-full items-center justify-between rounded-2xl border border-gray-200 bg-white px-6 py-4 text-left shadow-sm transition-colors hover:bg-gray-50"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100">
              <MessageSquare className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">피드백 게시판</p>
              <p className="text-sm text-gray-500">의견이나 불편한 점을 알려주세요</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400" />
        </button>
      </section>

      <GroupFormModal
        isOpen={isGroupFormOpen}
        onClose={() => setIsGroupFormOpen(false)}
        onSave={handleCreateGroup}
      />
    </div>
  );
};

interface CalendarCardProps {
  item: CalendarItem;
  onClick: () => void;
}

const CalendarCard = ({ item, onClick }: CalendarCardProps) => (
  <button
    type="button"
    onClick={onClick}
    className="group flex w-full items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
  >
    <div
      className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl"
      style={{ backgroundColor: `${item.color}20` }}
    >
      {item.type === 'personal' ? (
        <Calendar className="h-6 w-6" style={{ color: item.color }} />
      ) : (
        <Users className="h-6 w-6" style={{ color: item.color }} />
      )}
    </div>
    <div className="min-w-0 flex-1">
      <p className="truncate font-semibold text-gray-900">{item.name}</p>
      <p className="mt-0.5 text-sm text-gray-400">
        {item.type === 'personal' ? '개인 캘린더' : '그룹 캘린더'}
      </p>
    </div>
    <ChevronRight className={cn('h-5 w-5 flex-shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5')} />
  </button>
);

export default HomePage;