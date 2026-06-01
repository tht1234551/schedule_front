import type { VotePoll } from '@/types';

export const MOCK_POLLS: VotePoll[] = [
  {
    id: 'poll-1',
    groupId: 'group-1',
    title: '4월 팀 회식 날짜 투표',
    candidateDates: ['2026-04-18', '2026-04-19', '2026-04-25'],
    responses: [
      {
        userId: 'user-1',
        selections: [
          { date: '2026-04-18', status: 'available' },
          { date: '2026-04-19', status: 'unavailable' },
          { date: '2026-04-25', status: 'available' },
        ],
      },
      {
        userId: 'user-2',
        selections: [
          { date: '2026-04-18', status: 'available' },
          { date: '2026-04-19', status: 'available' },
          { date: '2026-04-25', status: 'maybe' },
        ],
      },
      {
        userId: 'user-3',
        selections: [
          { date: '2026-04-18', status: 'maybe' },
          { date: '2026-04-19', status: 'available' },
          { date: '2026-04-25', status: 'unavailable' },
        ],
      },
    ],
    createdAt: '2026-04-05',
  },
];
