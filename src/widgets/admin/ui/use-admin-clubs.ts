'use client';

import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { getAdminClubListOptions } from '@/entities/admin/api/queries';
import { toUrlCode } from '@/shared/lib/urlCodeConverter';

function useAdminClubs(universityCode: string) {
  const infiniteQuery = useSuspenseInfiniteQuery(
    getAdminClubListOptions(universityCode),
  );

  return {
    clubs: infiniteQuery.data.pages.flatMap((page) => page.clubs),
    universityCode: toUrlCode(universityCode),
    fetchNextPage: infiniteQuery.fetchNextPage,
    hasNextPage: infiniteQuery.hasNextPage,
    isFetchingNextPage: infiniteQuery.isFetchingNextPage,
  };
}

export default useAdminClubs;
