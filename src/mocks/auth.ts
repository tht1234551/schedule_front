import type { User } from '@/types';

export const MOCK_ACCOUNTS = [
  {
    email: 'test@test.com',
    password: 'test1234',
    user: {
      id: 'user-1',
      name: '테스트 유저',
      email: 'test@test.com',
    } satisfies User,
  },
  {
    email: 'test2@test.com',
    password: 'test1234',
    user: {
      id: 'user-2',
      name: '테스트 유저2',
      email: 'test2@test.com',
    } satisfies User,
  },
];
