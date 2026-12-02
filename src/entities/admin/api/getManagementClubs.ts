import dashboardClientApi from '@/shared/api/dashboard-client-api';
import type { ApiResponse, Pagination } from '@/shared/model/type';
import type { AdminClub } from '@/entities/admin/model/types';

interface Params {
  page: number;
  size: number;
  universityCode?: string;
}

export interface AdminClubsData {
  clubs: AdminClub[];
  page: Pagination;
}

async function getManagementClubs(params: Params): Promise<AdminClubsData> {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    size: String(params.size),
  });

  if (params.universityCode) {
    searchParams.set('universityCode', params.universityCode);
  }

  const json = await dashboardClientApi
    .get('admin/clubs', { searchParams })
    .json<ApiResponse<AdminClubsData>>();

  return json.data;
}

export default getManagementClubs;
