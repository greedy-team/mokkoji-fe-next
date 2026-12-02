import { HTTPError } from 'ky';
import dashboardClientApi from '@/shared/api/dashboard-client-api';

interface LoginParams {
  loginId: string;
  password: string;
}

/** 백엔드가 응답에 관리자 쿠키를 붙여 주므로 브라우저가 직접 부르는 것만으로 로그인된다. */
async function postDashboardLogin(
  params: LoginParams,
): Promise<{ ok: boolean; message?: string }> {
  try {
    await dashboardClientApi.post('admin/auth/login', { json: params });
    return { ok: true };
  } catch (error) {
    if (error instanceof HTTPError) {
      return {
        ok: false,
        message:
          error.response.status === 404
            ? '등록되지 않은 계정입니다.'
            : '아이디 또는 비밀번호를 확인해주세요.',
      };
    }
    return { ok: false, message: '로그인 중 오류가 발생했습니다.' };
  }
}

export default postDashboardLogin;
