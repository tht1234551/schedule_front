import type { CalendarItem } from '@/types';

export const MOCK_CALENDARS: CalendarItem[] = [
  {
    id: 'personal',
    type: 'personal',
    name: '내 캘린더',
    color: '#4f46e5',
  },
  {
    id: 'group-1',
    type: 'group',
    name: '팀 프로젝트',
    groupId: 'group-1',
    color: '#059669',
  },
  {
    id: 'group-2',
    type: 'group',
    name: '가족 모임',
    groupId: 'group-2',
    color: '#d97706',
  },
];
