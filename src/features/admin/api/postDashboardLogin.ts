import dashboardClientApi from '@/shared/api/dashboard-client-api';

export interface DashboardLoginParams {
  loginId: string;
  password: string;
}

/** 백엔드가 응답에 관리자 쿠키를 붙여 주므로 브라우저가 직접 부르는 것만으로 로그인된다. */
async function postDashboardLogin(params: DashboardLoginParams): Promise<void> {
  await dashboardClientApi.post('admin/auth/login', { json: params });
}

export default postDashboardLogin;
