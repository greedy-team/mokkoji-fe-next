import clientApi from '@/shared/api/client-api';
import type { ApiResponse } from '@/shared/model/type';
import type { FavoriteDateItem } from '@/entities/favorite/model/type';

async function getClientFavoriteByDate(
  yearMonth: string,
): Promise<FavoriteDateItem[]> {
  const json = await clientApi
    .get('favorites/recruit', {
      searchParams: { yearMonth },
    })
    .json<ApiResponse<FavoriteDateItem[]>>();
  return json.data;
}

export default getClientFavoriteByDate;
