import dashboardClientApi from '@/shared/api/dashboard-client-api';

async function deleteClub(clubId: number): Promise<void> {
  await dashboardClientApi.delete(`admin/clubs/${clubId}`);
}

export default deleteClub;
