import { queryOptions } from '@tanstack/react-query';
import getClientUniversities from './getClientUniversities';

export const universityBaseKey = ['universities'] as const;

export function getUniversityListOptions() {
  return queryOptions({
    queryKey: universityBaseKey,
    queryFn: getClientUniversities,
  });
}
