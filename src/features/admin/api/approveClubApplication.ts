import dashboardClientApi from '@/shared/api/dashboard-client-api';

async function approveClubApplication(applicationId: number): Promise<void> {
  await dashboardClientApi.patch(
    `admin/club-applications/${applicationId}/approve`,
  );
}

export default approveClubApplication;
