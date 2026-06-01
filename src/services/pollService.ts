import type { VotePoll } from '@/types';
import { MOCK_POLLS } from '@/mocks/polls';

let polls = [...MOCK_POLLS];

export const pollService = {
  getPollsByGroup: async (groupId: string): Promise<VotePoll[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(polls.filter((p) => p.groupId === groupId));
      }, 300);
    });
  },

  getPoll: async (pollId: string): Promise<VotePoll | null> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(polls.find((p) => p.id === pollId) ?? null);
      }, 300);
    });
  },

  createPoll: async (
    data: Omit<VotePoll, 'id' | 'responses' | 'createdAt'>,
  ): Promise<VotePoll> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newPoll: VotePoll = {
          ...data,
          id: `poll-${Date.now()}`,
          responses: [],
          createdAt: new Date().toISOString().split('T')[0],
        };
        polls.push(newPoll);
        resolve(newPoll);
      }, 300);
    });
  },

  submitResponse: async (
    pollId: string,
    userId: string,
    selections: { date: string; status: 'available' | 'unavailable' | 'maybe' }[],
  ): Promise<VotePoll> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = polls.findIndex((p) => p.id === pollId);
        if (index === -1) {
          reject(new Error('Poll not found'));
          return;
        }
        const poll = polls[index];
        const existing = poll.responses.findIndex((r) => r.userId === userId);
        const newResponses = [...poll.responses];
        if (existing !== -1) {
          newResponses[existing] = { userId, selections };
        } else {
          newResponses.push({ userId, selections });
        }
        const updated = { ...poll, responses: newResponses };
        polls[index] = updated;
        resolve(updated);
      }, 300);
    });
  },

  deletePoll: async (pollId: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        polls = polls.filter((p) => p.id !== pollId);
        resolve();
      }, 300);
    });
  },
};
