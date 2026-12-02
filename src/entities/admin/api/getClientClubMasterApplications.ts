import dashboardClientApi from '@/shared/api/dashboard-client-api';
import type { ApiResponse } from '@/shared/model/type';
import type {
  ClubMasterApplication,
  PaginationMeta,
} from '@/entities/admin/model/types';

interface Params {
  page: number;
  size: number;
  universityCode?: string;
}

interface ClubMasterApplicationsResponse {
  applications: ClubMasterApplication[];
  pagination: PaginationMeta;
}

async function getClientClubMasterApplications({
  universityCode,
  ...params
}: Params): Promise<ClubMasterApplication[]> {
  const response = await dashboardClientApi
    .get('admin/club-master-applications', {
      searchParams: {
        ...params,
        ...(universityCode ? { universityCode } : {}),
      },
    })
    .json<ApiResponse<ClubMasterApplicationsResponse>>();
  return response.data?.applications ?? [];
}

export default getClientClubMasterApplications;
