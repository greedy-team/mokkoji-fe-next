import clientApi from '@/shared/api/client-api';
import type { ApiResponse } from '@/shared/model/type';
import type { UniversitiesResponse, University } from '../model/type';

async function getClientUniversities(): Promise<University[]> {
  const response = await clientApi
    .get('universities')
    .json<ApiResponse<UniversitiesResponse>>();
  return response.data?.universities ?? [];
}

export default getClientUniversities;
