import type { Group, GroupRole, GroupSummary } from '@/types';
import api from '@/api/instance';

interface GroupSummaryResponseDto {
  id: number;
  groupName: string;
}

interface GroupMemberResponseDto {
  userId: number;
  username: string;
  role: GroupRole;
}

interface GroupResponseDto {
  id: number;
  groupName: string;
  members: GroupMemberResponseDto[];
  createdAt: string;
  updatedAt: string;
}

interface GroupMemberRequestDto {
  inviteEmail: string;
}

interface GroupRequestDto {
  groupName: string;
  members: GroupMemberRequestDto[];
}

interface GroupInviteRequestDto {
  invitations: GroupMemberRequestDto[];
}

const toSummary = (dto: GroupSummaryResponseDto): GroupSummary => ({
  id: String(dto.id),
  name: dto.groupName,
});

const toGroup = (dto: GroupResponseDto): Group => ({
  id: String(dto.id),
  name: dto.groupName,
  members: dto.members.map((m) => ({
    id: String(m.userId),
    name: m.username,
    email: '',
    role: m.role,
  })),
  createdAt: dto.createdAt?.slice(0, 10) ?? '',
});

export const groupService = {
  getMyGroups: async (): Promise<GroupSummary[]> => {
    const res = await api.get<GroupSummaryResponseDto[]>('/groups');
    return res.data.map(toSummary);
  },

  getMyInvitations: async (): Promise<GroupSummary[]> => {
    const res = await api.get<GroupSummaryResponseDto[]>('/groups/invitations');
    return res.data.map(toSummary);
  },

  createGroup: async (name: string, inviteEmails: string[] = []): Promise<Group> => {
    const body: GroupRequestDto = {
      groupName: name,
      members: inviteEmails
        .map((e) => e.trim())
        .filter((e) => e.length > 0)
        .map((inviteEmail) => ({ inviteEmail })),
    };
    const res = await api.post<GroupResponseDto>('/groups', body);
    return toGroup(res.data);
  },

  inviteMembers: async (groupId: string, inviteEmails: string[]): Promise<GroupMemberResponseDto[]> => {
    const body: GroupInviteRequestDto = {
      invitations: inviteEmails
        .map((e) => e.trim())
        .filter((e) => e.length > 0)
        .map((inviteEmail) => ({ inviteEmail })),
    };
    const res = await api.post<GroupMemberResponseDto[]>(
      `/groups/${groupId}/invitations`,
      body,
    );
    return res.data;
  },

  acceptInvitation: async (groupId: string): Promise<void> => {
    await api.post(`/groups/${groupId}/invitations/accept`);
  },

  declineInvitation: async (groupId: string): Promise<void> => {
    await api.post(`/groups/${groupId}/invitations/decline`);
  },
};