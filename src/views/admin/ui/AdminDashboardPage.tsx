'use client';

import dynamic from 'next/dynamic';
import { AsyncBoundaryWithQuery } from '@/shared/ui/AsyncBoundary';
import ErrorBoundaryUi from '@/shared/ui/error-boundary-ui';
import DotsPulseLoader from '@/shared/ui/DotsPulseLoader';

// 대시보드는 브라우저가 관리자 쿠키로 백엔드를 직접 부르므로 서버 렌더링에서는 그리지 않는다.
// 서버에서 그리면 useSuspenseQuery 가 서버에서 dashboard-client-api 를 불러 실패한다
const AdminDashboardContent = dynamic(() => import('./AdminDashboardContent'), {
  ssr: false,
  loading: () => <DotsPulseLoader />,
});

function AdminDashboardPage() {
  return (
    <AsyncBoundaryWithQuery
      pendingFallback={<DotsPulseLoader />}
      rejectedFallback={<ErrorBoundaryUi />}
    >
      <AdminDashboardContent />
    </AsyncBoundaryWithQuery>
  );
}

export default AdminDashboardPage;
