import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_ACCESS_TOKEN_COOKIE_NAME,
  ADMIN_AUTH_COOKIE_NAMES,
  ADMIN_REFRESH_TOKEN_COOKIE_NAME,
  LEGACY_DASHBOARD_SESSION_COOKIE_NAME,
  buildForwardedCookieHeader,
  needsTokenRefresh,
  relaySetCookies,
} from '@/shared/lib/auth-cookie';
import { applySetCookie } from './session';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface DashboardSessionState {
  isAuthenticated: boolean;
  refreshedCookies: Headers | null;
}

/** Edge Runtime 이라 네이티브 fetch 로 관리자 refresh 쿠키를 백엔드에 그대로 보낸다. */
async function refreshAdminTokens(req: NextRequest): Promise<Response | null> {
  const cookieHeader = buildForwardedCookieHeader(
    (name) => req.cookies.get(name)?.value,
    ADMIN_AUTH_COOKIE_NAMES,
  );
  if (!cookieHeader) return null;
  try {
    return await fetch(`${API_URL}/admin/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: cookieHeader },
    });
  } catch {
    return null;
  }
}

async function resolveDashboardSession(
  req: NextRequest,
): Promise<DashboardSessionState> {
  const accessToken = req.cookies.get(ADMIN_ACCESS_TOKEN_COOKIE_NAME)?.value;
  const refreshToken = req.cookies.get(ADMIN_REFRESH_TOKEN_COOKIE_NAME)?.value;

  if (!needsTokenRefresh({ accessToken, refreshToken, now: Date.now() })) {
    return { isAuthenticated: !!accessToken, refreshedCookies: null };
  }

  const response = await refreshAdminTokens(req);
  if (!response) {
    return { isAuthenticated: false, refreshedCookies: null };
  }
  return { isAuthenticated: response.ok, refreshedCookies: response.headers };
}

function decideResponse(
  req: NextRequest,
  isAuthenticated: boolean,
): NextResponse {
  if (req.nextUrl.pathname === '/dashboard/login') {
    return isAuthenticated
      ? NextResponse.redirect(new URL('/dashboard', req.nextUrl))
      : NextResponse.next();
  }

  return isAuthenticated
    ? NextResponse.next()
    : NextResponse.redirect(new URL('/dashboard/login', req.nextUrl));
}

/**
 * 대시보드 전용 인증 처리.
 * 메인 서비스와 분리된 관리자 쿠키(admin_access_token·admin_refresh_token)로 판단하며,
 * 학교 코드 체계를 쓰지 않으므로 메인 흐름과 완전히 분리한다.
 *
 * @returns 대시보드 경로가 아니면 null — 호출부가 메인 흐름으로 넘긴다
 */
export default async function handleDashboardAuth(
  req: NextRequest,
): Promise<NextResponse | null> {
  const { pathname } = req.nextUrl;

  if (pathname !== '/dashboard' && !pathname.startsWith('/dashboard/'))
    return null;

  const sessionState = await resolveDashboardSession(req);
  const response = decideResponse(req, sessionState.isAuthenticated);

  // delete 는 NextResponse 내부 쿠키 목록을 기준으로 Set-Cookie 를 다시 쓴다.
  // relay 보다 뒤에 두면 직접 append 한 인증 쿠키가 지워지므로 순서를 바꾸지 말 것.
  if (req.cookies.has(LEGACY_DASHBOARD_SESSION_COOKIE_NAME)) {
    response.cookies.delete(LEGACY_DASHBOARD_SESSION_COOKIE_NAME);
  }
  if (sessionState.refreshedCookies) {
    relaySetCookies(sessionState.refreshedCookies, response.headers);
    applySetCookie(req, response);
  }

  return response;
}
