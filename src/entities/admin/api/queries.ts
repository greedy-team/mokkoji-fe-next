import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import type { ApplicationStatus } from '@/entities/admin/model/types';
import getManagementClubs from './getManagementClubs';
import getClientAdminInfo from './getClientAdminInfo';
import getClientClubApplications from './getClientClubApplications';
import getClientClubMasterApplications from './getClientClubMasterApplications';

export const ADMIN_CLUBS_PAGE_SIZE = 20;
const APPLICATION_PAGE_SIZE = 100;

export const adminBaseKey = ['admin'] as const;
export const adminClubBaseKey = [...adminBaseKey, 'clubs'] as const;
export const clubApplicationBaseKey = [
  ...adminBaseKey,
  'club-applications',
] as const;
export const clubMasterApplicationBaseKey = [
  ...adminBaseKey,
  'club-master-applications',
] as const;

export function getAdminInfoOptions() {
  return queryOptions({
    queryKey: [...adminBaseKey, 'me'],
    queryFn: getClientAdminInfo,
  });
}

export function getClubApplicationListOptions(
  status: ApplicationStatus,
  universityCode?: string,
) {
  return queryOptions({
    queryKey: [...clubApplicationBaseKey, status, universityCode],
    queryFn: () =>
      getClientClubApplications({
        status,
        page: 1,
        size: APPLICATION_PAGE_SIZE,
        universityCode,
      }),
  });
}

export function getClubMasterApplicationListOptions(universityCode?: string) {
  return queryOptions({
    queryKey: [...clubMasterApplicationBaseKey, universityCode],
    queryFn: () =>
      getClientClubMasterApplications({
        page: 1,
        size: APPLICATION_PAGE_SIZE,
        universityCode,
      }),
  });
}

export function getAdminClubListOptions(universityCode?: string) {
  return infiniteQueryOptions({
    queryKey: [...adminClubBaseKey, universityCode],
    queryFn: ({ pageParam }) =>
      getManagementClubs({
        page: pageParam as number,
        size: ADMIN_CLUBS_PAGE_SIZE,
        universityCode,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage?.page && allPages.length < lastPage.page.totalPages
        ? allPages.length + 1
        : undefined,
    enabled: !!universityCode,
  });
}
