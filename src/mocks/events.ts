import type { Event } from '../types';

export const MOCK_EVENTS: Event[] = [
  {
    id: '1',
    title: '팀 회의',
    date: '2026-04-10',
    startTime: '10:00',
    endTime: '11:00',
    description: '주간 업무 보고 및 계획 수립',
    color: '#3b82f6',
    userId: 'user-1',
    groupId: 'group-1',
    visibility: 'public'
  },
  {
    id: '2',
    title: '개인 병원 예약',
    date: '2026-04-12',
    startTime: '14:30',
    endTime: '15:30',
    color: '#ef4444',
    userId: 'user-1',
    visibility: 'private'
  },
  {
    id: '3',
    title: '운동',
    date: '2026-04-15',
    startTime: '07:00',
    endTime: '08:30',
    color: '#10b981',
    userId: 'user-1',
    visibility: 'busy-only'
  },
  {
    id: '4',
    title: '동창회 (비공개)',
    date: '2026-04-20',
    startTime: '18:00',
    endTime: '21:00',
    color: '#f59e0b',
    userId: 'user-1',
    visibility: 'private'
  },
  // 다른 멤버의 일정 (그룹 충돌 감지용)
  {
    id: '5',
    title: '코드 리뷰',
    date: '2026-04-10',
    startTime: '10:30',
    endTime: '11:30',
    color: '#8b5cf6',
    userId: 'user-2',
    groupId: 'group-1',
    visibility: 'public'
  },
  {
    id: '6',
    title: '치과 예약',
    date: '2026-04-15',
    startTime: '07:30',
    endTime: '09:00',
    color: '#ec4899',
    userId: 'user-3',
    groupId: 'group-1',
    visibility: 'busy-only'
  },
];
