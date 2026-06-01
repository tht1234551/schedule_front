import type { ContentsPolicyType, Event, OwnerType, Visibility } from '../types';
import api from '../api/instance';

interface JobCreateRequestDto {
  title: string;
  startAt: string; // ISO LocalDateTime (YYYY-MM-DDTHH:mm:ss)
  endAt: string;
  ownerType: OwnerType;
  groupId?: number | null;
  contentsPolicyType: ContentsPolicyType;
  hexColor?: string;
  description?: string;
}

interface JobUpdateRequestDto {
  title?: string;
  startAt?: string;
  endAt?: string;
  hexColor?: string;
  description?: string;
  contentsPolicyType?: ContentsPolicyType;
}

interface JobResponseDto {
  id: number;
  userId: number;
  title: string;
  startDateTime: string;
  endDateTime: string;
  contentsPolicyType?: ContentsPolicyType;
  hexColor?: string;
  description?: string;
  ownerType?: OwnerType;
  groupId?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

interface GroupJobsResponseDto {
  groupId: number;
  jobs: JobResponseDto[];
}

const VISIBILITY_TO_POLICY: Record<Visibility, ContentsPolicyType> = {
  public: 'PUBLIC',
  private: 'PRIVATE',
  'busy-only': 'MASKED',
};

const POLICY_TO_VISIBILITY: Record<ContentsPolicyType, Visibility> = {
  PUBLIC: 'public',
  PRIVATE: 'private',
  MASKED: 'busy-only',
};

const toIsoDateTime = (date: string, time: string | undefined, fallback: string) => {
  const t = time && time.length > 0 ? time : fallback;
  return `${date}T${t.length === 5 ? `${t}:00` : t}`;
};

const toCreateRequest = (data: Omit<Event, 'id'>): JobCreateRequestDto => {
  const endDate = data.endDate || data.date;
  const ownerType: OwnerType = data.groupId ? 'GROUP' : 'USER';
  const groupIdNum = data.groupId ? Number(data.groupId) : null;
  return {
    title: data.title,
    startAt: toIsoDateTime(data.date, data.startTime, '00:00:00'),
    endAt: toIsoDateTime(endDate, data.endTime, '23:59:00'),
    ownerType,
    groupId: ownerType === 'GROUP' ? groupIdNum : null,
    contentsPolicyType: VISIBILITY_TO_POLICY[data.visibility],
    hexColor: data.color,
    description: data.description,
  };
};

const toUpdateRequest = (data: Omit<Event, 'id'>): JobUpdateRequestDto => {
  const endDate = data.endDate || data.date;
  return {
    title: data.title,
    startAt: toIsoDateTime(data.date, data.startTime, '00:00:00'),
    endAt: toIsoDateTime(endDate, data.endTime, '23:59:00'),
    hexColor: data.color,
    description: data.description,
    contentsPolicyType: VISIBILITY_TO_POLICY[data.visibility],
  };
};

const fromJobResponse = (dto: JobResponseDto, fallbackGroupId?: string): Event => {
  const [startDate, startTimeRaw] = dto.startDateTime.split('T');
  const [endDate, endTimeRaw] = dto.endDateTime.split('T');
  const groupId = dto.groupId != null ? String(dto.groupId) : fallbackGroupId;
  return {
    id: String(dto.id),
    title: dto.title,
    date: startDate,
    endDate: endDate !== startDate ? endDate : undefined,
    startTime: startTimeRaw?.slice(0, 5),
    endTime: endTimeRaw?.slice(0, 5),
    color: dto.hexColor,
    description: dto.description,
    userId: String(dto.userId),
    groupId,
    visibility: dto.contentsPolicyType
      ? POLICY_TO_VISIBILITY[dto.contentsPolicyType]
      : 'private',
  };
};

export const eventService = {
  // 개인 월별 일정 조회 (month: 0-11, 백엔드는 1-12)
  getPersonalEventsByMonth: async (year: number, month: number): Promise<Event[]> => {
    const res = await api.get<JobResponseDto[]>('/jobs', {
      params: { year, month: month + 1 },
    });
    return res.data.map((dto) => fromJobResponse(dto));
  },

  // 그룹 월별 일정 조회 (그룹 멤버 전체의 일정)
  getGroupEventsByMonth: async (
    groupId: string,
    year: number,
    month: number,
  ): Promise<Event[]> => {
    const res = await api.get<GroupJobsResponseDto>(`/groups/${groupId}/jobs`, {
      params: { year, month: month + 1 },
    });
    return res.data.jobs.map((dto) => fromJobResponse(dto, groupId));
  },

  createEvent: async (data: Omit<Event, 'id'>): Promise<Event> => {
    const res = await api.post<JobResponseDto>('/jobs', toCreateRequest(data));
    return fromJobResponse(res.data, data.groupId);
  },

  updateEvent: async (id: string, data: Omit<Event, 'id'>): Promise<Event> => {
    const res = await api.patch<JobResponseDto>(`/jobs/${id}`, toUpdateRequest(data));
    return fromJobResponse(res.data, data.groupId);
  },

  deleteEvent: async (id: string): Promise<void> => {
    await api.delete(`/jobs/${id}`);
  },
};