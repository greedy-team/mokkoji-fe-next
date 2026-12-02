import dashboardClientApi from '@/shared/api/dashboard-client-api';

async function approveClubMasterApplication(
  applicationId: number,
): Promise<void> {
  await dashboardClientApi.patch(
    `admin/club-master-applications/${applicationId}/approve`,
  );
}

export default approveClubMasterApplication;
