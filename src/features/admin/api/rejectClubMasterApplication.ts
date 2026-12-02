import dashboardClientApi from '@/shared/api/dashboard-client-api';
import createErrorResponse from '@/shared/lib/error-message';

async function rejectClubMasterApplication(
  applicationId: number,
  rejectReason?: string,
) {
  try {
    await dashboardClientApi.patch(
      `admin/club-master-applications/${applicationId}/reject`,
      {
        json: { rejectReason },
      },
    );
    return { ok: true, message: '동아리장 신청을 반려했습니다.', status: 200 };
  } catch (error) {
    return createErrorResponse(error as Error);
  }
}

export default rejectClubMasterApplication;
