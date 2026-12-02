import dashboardClientApi from '@/shared/api/dashboard-client-api';
import type { ApiResponse } from '@/shared/model/type';
import type {
  ApplicationStatus,
  ClubApplication,
  PaginationMeta,
} from '@/entities/admin/model/types';

interface Params {
  status: ApplicationStatus;
  page: number;
  size: number;
  universityCode?: string;
}

interface ClubApplicationsResponse {
  applications: ClubApplication[];
  page: PaginationMeta;
}

async function getClientClubApplications({
  universityCode,
  ...params
}: Params): Promise<ClubApplication[]> {
  const response = await dashboardClientApi
    .get('admin/club-applications', {
      searchParams: {
        ...params,
        ...(universityCode ? { universityCode } : {}),
      },
    })
    .json<ApiResponse<ClubApplicationsResponse>>();
  return response.data?.applications ?? [];
}

export default getClientClubApplications;
