import type { Group } from '@/types';

export const MOCK_GROUPS: Group[] = [
  {
    id: 'group-1',
    name: '팀 프로젝트',
    createdAt: '2026-01-15',
    members: [
      { id: 'user-1', name: '테스트 유저', email: 'test@test.com' },
      { id: 'user-2', name: '테스트 유저2', email: 'test2@test.com' },
      { id: 'user-3', name: '김민지', email: 'minji@test.com' },
    ],
  },
  {
    id: 'group-2',
    name: '가족 모임',
    createdAt: '2026-02-01',
    members: [
      { id: 'user-1', name: '테스트 유저', email: 'test@test.com' },
      { id: 'user-4', name: '이준혁', email: 'junho@test.com' },
      { id: 'user-5', name: '박서연', email: 'seoyeon@test.com' },
      { id: 'user-6', name: '최도윤', email: 'doyun@test.com' },
    ],
  },
];
