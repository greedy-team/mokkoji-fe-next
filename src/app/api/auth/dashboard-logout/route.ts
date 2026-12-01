/* eslint-disable import/prefer-default-export */
import { NextRequest, NextResponse } from 'next/server';
import dashboardApi from '@/shared/api/dashboard-api';
import {
  LEGACY_DASHBOARD_SESSION_COOKIE_NAME,
  relaySetCookies,
} from '@/shared/lib/auth-cookie';

/**
 * 관리자 쿠키는 백엔드가 .mokkoji.site 도메인으로 발급해 Next 가 직접 지울 수 없다.
 * 백엔드 로그아웃이 내려주는 만료 쿠키를 그대로 옮긴다. 백엔드는 토큰이 없거나 만료돼도 만료 쿠키를 준다.
 */
async function logout(response: NextResponse): Promise<NextResponse> {
  const logoutResponse = await dashboardApi.post('admin/auth/logout', {
    throwHttpErrors: false,
  });
  response.cookies.delete(LEGACY_DASHBOARD_SESSION_COOKIE_NAME);
  relaySetCookies(logoutResponse.headers, response.headers);
  return response;
}

export async function POST() {
  return logout(NextResponse.json({ ok: true }));
}

export async function GET(req: NextRequest) {
  return logout(NextResponse.redirect(new URL('/dashboard/login', req.url)));
}
