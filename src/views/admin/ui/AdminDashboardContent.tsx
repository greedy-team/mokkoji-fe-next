'use client';

import { useSearchParams } from 'next/navigation';
import { useSuspenseQueries } from '@tanstack/react-query';
import { AsyncBoundaryWithQuery } from '@/shared/ui/AsyncBoundary';
import ErrorBoundaryUi from '@/shared/ui/error-boundary-ui';
import DotsPulseLoader from '@/shared/ui/DotsPulseLoader';
import DashboardForceLogout from '@/features/admin/ui/DashboardForceLogout';
import { getAdminInfoOptions } from '@/entities/admin/api/queries';
import { getUniversityListOptions } from '@/entities/university/api/queries';
import AdminMainView from './AdminMainView';
import AdminDashboardView from './AdminDashboardView';
import AdminApplicationSection from './AdminApplicationSection';

function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const [{ data: adminInfo }, { data: universities }] = useSuspenseQueries({
    queries: [getAdminInfoOptions(), getUniversityListOptions()],
  });

  if (!adminInfo) return <DashboardForceLogout />;

  const universityOptions = universities.map(({ code, name }) => ({
    code,
    name,
  }));
  const universityCode =
    adminInfo.role === 'MOKKOJI_ADMIN'
      ? (searchParams.get('universityCode') ?? universityOptions[0]?.code)
      : (adminInfo.universityCode ?? undefined);

  return (
    <AdminMainView
      adminUniversityCode={adminInfo.universityCode ?? undefined}
      dashboardContent={
        <AdminDashboardView
          role={adminInfo.role}
          universities={universityOptions}
          selectedCode={universityCode ?? ''}
          applicationContent={
            <AsyncBoundaryWithQuery
              key={universityCode}
              pendingFallback={<DotsPulseLoader />}
              rejectedFallback={<ErrorBoundaryUi />}
            >
              <AdminApplicationSection universityCode={universityCode} />
            </AsyncBoundaryWithQuery>
          }
        />
      }
    />
  );
}

export default AdminDashboardContent;
