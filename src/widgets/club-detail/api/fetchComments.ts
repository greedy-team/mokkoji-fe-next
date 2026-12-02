import clientApi from '@/shared/api/client-api';
import { ClubComment } from '@/entities/club-detail/model/type';
import type { ApiResponse } from '@/shared/model/type';

export default async function fetchComments(
  clubId: number,
): Promise<ClubComment[]> {
  try {
    const json = await clientApi
      .get(`comments/${clubId}`)
      .json<ApiResponse<{ comments: ClubComment[] }>>();
    return json.data.comments;
  } catch {
    return [];
  }
}
