import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// 콜백 라우트는 next/server·ky에 묶여 있어 소스를 정적으로 검사한다.
const callback = readFileSync(
  'src/app/api/auth/callback/kakao/route.ts',
  'utf8',
).replace(/\/\/[^\n]*/g, '');

test('로그인에서 role을 따로 조회하지 않는다', () => {
  // 백엔드 GET users 응답에 role이 이미 들어 있고, 서버의 getSession()이
  // 매 요청 그 값을 읽는다. 로그인 때 따로 부르면 호출만 하나 늘어난다.
  assert.doesNotMatch(
    callback,
    /'users\/roles'/,
    'GET users 응답에 role이 있으므로 users/roles를 따로 부를 필요가 없다',
  );
});

test('백엔드가 준 인증 쿠키를 브라우저로 중계한다', () => {
  // 서버끼리의 호출이라 백엔드가 Next에 준 Set-Cookie는 브라우저까지
  // 저절로 가지 않는다. 중계하지 않으면 로그인해도 세션이 안 남는다.
  assert.match(
    callback,
    /relaySetCookies\(/,
    '백엔드 응답의 Set-Cookie를 리다이렉트 응답에 옮겨야 한다',
  );
});

test('legacy 쿠키 삭제가 중계보다 앞에 온다', () => {
  // delete는 NextResponse 내부 쿠키 목록을 기준으로 Set-Cookie를 다시 쓴다.
  // 중계 뒤에 두면 방금 붙인 인증 쿠키가 함께 지워진다(#780에서 겪음).
  const deleteAt = callback.indexOf('cookies.delete(');
  const relayAt = callback.indexOf('relaySetCookies(');

  assert.ok(deleteAt !== -1 && relayAt !== -1, '두 호출을 모두 찾지 못했다');
  assert.ok(
    deleteAt < relayAt,
    'legacy 쿠키 삭제를 중계 뒤에 두면 인증 쿠키까지 지워진다',
  );
});
