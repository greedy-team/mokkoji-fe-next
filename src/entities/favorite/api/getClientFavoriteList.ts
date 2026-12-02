import clientApi from '@/shared/api/client-api';
import type { ApiResponse, FavoriteList } from '@/shared/model/type';

interface GetClientFavoriteListParams {
  page: number;
  size: number;
}

async function getClientFavoriteList({
  page,
  size,
}: GetClientFavoriteListParams): Promise<FavoriteList> {
  const json = await clientApi
    .get('favorites', {
      searchParams: { page: String(page), size: String(size) },
    })
    .json<ApiResponse<FavoriteList>>();
  return json.data;
}

export default getClientFavoriteList;
