/* eslint-disable import/prefer-default-export */
import { NextRequest, NextResponse } from 'next/server';
import { HTTPError } from 'ky';
import serverApi from '@/shared/api/server-api';
import {
  LEGACY_DASHBOARD_SESSION_COOKIE_NAME,
  relaySetCookies,
} from '@/shared/lib/auth-cookie';

export async function POST(req: NextRequest) {
  try {
    const { loginId, password } = await req.json();

    const loginResponse = await serverApi.post('admin/auth/login', {
      json: { loginId, password },
    });

    const response = NextResponse.json({ ok: true });
    // delete 는 NextResponse 내부 쿠키 목록을 기준으로 Set-Cookie 를 다시 쓴다.
    // relay 보다 뒤에 두면 직접 append 한 인증 쿠키가 지워지므로 순서를 바꾸지 말 것.
    response.cookies.delete(LEGACY_DASHBOARD_SESSION_COOKIE_NAME);
    relaySetCookies(loginResponse.headers, response.headers);
    return response;
  } catch (error) {
    if (error instanceof HTTPError) {
      const { status } = error.response;
      const message =
        status === 404
          ? '등록되지 않은 계정입니다.'
          : '아이디 또는 비밀번호를 확인해주세요.';
      return NextResponse.json({ ok: false, message }, { status });
    }
    console.error('[dashboard-login error]', error);
    return NextResponse.json(
      { ok: false, message: '로그인 중 오류가 발생했습니다.' },
      { status: 500 },
    );
  }
}
