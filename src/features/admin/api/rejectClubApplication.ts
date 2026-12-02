import dashboardClientApi from '@/shared/api/dashboard-client-api';

async function rejectClubApplication(
  applicationId: number,
  rejectReason?: string,
): Promise<void> {
  await dashboardClientApi.patch(
    `admin/club-applications/${applicationId}/reject`,
    { json: { rejectReason } },
  );
}

export default rejectClubApplication;
