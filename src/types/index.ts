// 백엔드 enum
export type ContentsPolicyType = 'PUBLIC' | 'PRIVATE' | 'MASKED';
export type OwnerType = 'USER' | 'GROUP';
export type GroupRole = 'ADMIN' | 'MEMBER';

// 화면용 가시성 (백엔드 ContentsPolicyType과 1:1)
export type Visibility = 'public' | 'private' | 'busy-only';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: GroupRole;
}

export interface Group {
  id: string;
  name: string;
  members: Member[];
  createdAt: string;
}

export interface GroupSummary {
  id: string;
  name: string;
}

export interface GroupInvitation {
  groupId: string;
  groupName: string;
}

export interface CalendarItem {
  id: string;
  type: 'personal' | 'group';
  name: string;
  groupId?: string;
  color: string;
}

export interface Event {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (시작일자)
  endDate?: string; // YYYY-MM-DD (종료일자)
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  description?: string;
  color?: string;
  userId: string;
  groupId?: string;
  visibility: Visibility;
}

export interface VotePoll {
  id: string;
  groupId: string;
  title: string;
  candidateDates: string[]; // YYYY-MM-DD
  responses: {
    userId: string;
    selections: {
      date: string;
      status: 'available' | 'unavailable' | 'maybe';
    }[];
  }[];
  createdAt: string;
}