'use client';

import dynamic from 'next/dynamic';
import SharedLoading from '@/shared/ui/loading';
import { AsyncBoundaryWithQuery } from '@/shared/ui/AsyncBoundary';
import ErrorBoundaryUi from '@/shared/ui/error-boundary-ui';

const FavoriteDynamicSection = dynamic(
  () => import('./favorite-dynamic-section'),
  { ssr: false, loading: () => <SharedLoading /> },
);

function FavoriteDateSection() {
  return (
    <>
      <h1 className="mt-18 mb-7 text-2xl font-bold">모집 일정</h1>
      <AsyncBoundaryWithQuery
        pendingFallback={<SharedLoading />}
        rejectedFallback={<ErrorBoundaryUi />}
      >
        <FavoriteDynamicSection />
      </AsyncBoundaryWithQuery>
    </>
  );
}

export default FavoriteDateSection;
