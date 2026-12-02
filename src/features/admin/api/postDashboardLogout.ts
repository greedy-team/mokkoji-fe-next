import dashboardClientApi from '@/shared/api/dashboard-client-api';

/** 백엔드가 토큰이 없거나 만료돼도 만료 쿠키를 내려주므로, 응답만 받으면 브라우저 쿠키가 지워진다. */
async function postDashboardLogout(): Promise<void> {
  await dashboardClientApi.post('admin/auth/logout');
}

export default postDashboardLogout;
