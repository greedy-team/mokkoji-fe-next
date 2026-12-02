import dashboardClientApi from '@/shared/api/dashboard-client-api';

async function rejectClubMasterApplication(
  applicationId: number,
  rejectReason?: string,
): Promise<void> {
  await dashboardClientApi.patch(
    `admin/club-master-applications/${applicationId}/reject`,
    { json: { rejectReason } },
  );
}

export default rejectClubMasterApplication;
