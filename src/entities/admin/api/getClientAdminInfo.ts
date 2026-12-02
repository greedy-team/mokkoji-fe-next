import { HTTPError } from 'ky';
import dashboardClientApi from '@/shared/api/dashboard-client-api';
import type { ApiResponse } from '@/shared/model/type';
import type { AdminInfo } from '@/entities/admin/model/types';

const SERVER_ERROR_STATUS = 500;

/**
 * 관리자 정보를 받지 못하는 4xx(토큰 무효·관리자 없음·권한 없음)는 로그아웃 대상이라 null 로 돌려준다.
 * 5xx 는 다시 시도할 수 있는 장애라 에러 바운더리로 던진다.
 */
async function getClientAdminInfo(): Promise<AdminInfo | null> {
  try {
    const response = await dashboardClientApi
      .get('admin/me')
      .json<ApiResponse<AdminInfo>>();
    return response.data ?? null;
  } catch (error) {
    if (
      error instanceof HTTPError &&
      error.response.status < SERVER_ERROR_STATUS
    ) {
      return null;
    }
    throw error;
  }
}

export default getClientAdminInfo;
