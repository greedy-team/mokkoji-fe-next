import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// jsdom·testing-library가 없어 훅을 렌더할 수 없으므로 소스를 정적으로 검사한다.
// 노리는 회귀는 하나다: effect 의존성에 매 렌더 새로 만들어지는 값이 들어가
// EventSource가 중복으로 열리는 것. 2026-11-25에 router를 넣어 실제로 겪었고,
// dev 로그에 한 사용자의 subscribe 연결이 4개 쌓였다.
const source = readFileSync(
  'src/entities/notification/lib/useNotificationStream.ts',
  'utf8',
);

const dependencyArray = source.match(/\n\s*\}, \[([^\]]*)\]\);/);

test('SSE effect의 의존성 배열을 찾을 수 있다', () => {
  assert.ok(dependencyArray, 'useEffect 의존성 배열을 찾지 못했다');
});

test('SSE effect는 status에만 의존한다', () => {
  const dependencies = dependencyArray![1]
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  assert.deepEqual(
    dependencies,
    ['status'],
    `의존성에 ${dependencies.join(', ')}가 있다. router·queryClient처럼 매 렌더 ` +
      '새로 만들어지는 값을 넣으면 effect가 재실행돼 EventSource가 중복으로 열린다. ' +
      'ref로 넘길 것.',
  );
});

test('effect 안에서 router·queryClient를 직접 쓰지 않는다', () => {
  const effectBody = source
    .slice(source.indexOf('useEffect(() => {'), source.lastIndexOf('}, ['))
    // 주석 안의 router.refresh() 언급은 코드가 아니다
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');

  // ref 경유(routerRef.current)는 허용, 직접 참조(router.)는 금지
  assert.doesNotMatch(
    effectBody,
    /(?<!Ref\.current)\brouter\.(refresh|push|replace)\(/,
    'effect 안에서 router를 직접 호출하면 의존성을 되돌리기 쉽다. routerRef.current를 쓸 것',
  );
  assert.doesNotMatch(
    effectBody,
    /(?<!Ref\.current)\bqueryClient\.invalidateQueries\(/,
    'effect 안에서 queryClient를 직접 쓰면 의존성을 되돌리기 쉽다. queryClientRef.current를 쓸 것',
  );
});

test('연결 해제가 cleanup에 있다', () => {
  const cleanup = source.slice(source.lastIndexOf('return () =>'));

  assert.match(
    cleanup,
    /source\.close\(\)/,
    'cleanup에서 close하지 않으면 언마운트 후에도 연결이 남는다',
  );
});

test('페이지를 떠날 때도 연결을 닫는다', () => {
  // 브라우저의 정리를 기다리면 서버가 최대 30초간 emitter를 들고 있어,
  // HTTP/1.1의 호스트당 연결 6개 제한을 SSE가 잠식한다.
  assert.match(
    source,
    /addEventListener\('pagehide'/,
    'pagehide에서 close하지 않으면 새로고침 때마다 연결이 쌓인다',
  );
  assert.match(
    source,
    /removeEventListener\('pagehide'/,
    'cleanup에서 리스너를 떼지 않으면 언마운트 후에도 핸들러가 남는다',
  );
});

test('권한 변경 시 클라이언트 세션도 함께 갱신한다', () => {
  // AppSessionProvider는 initialSession을 useState 초기값으로만 쓴다.
  // router.refresh()가 새 세션을 내려줘도 그 state는 그대로라,
  // session.role을 읽는 "동아리 관리" 링크가 승격 전 권한으로 계속 막는다.
  // 서버 트리와 클라이언트 세션을 같이 갱신해야 한다.
  assert.match(
    source,
    /refreshSessionRef\.current\(\)/,
    'useSession().refresh를 부르지 않으면 클라이언트 세션이 낡은 채로 남는다',
  );

  const applyBody = source.slice(
    source.indexOf('const applyRoleChange'),
    source.indexOf('let source: EventSource'),
  );
  assert.match(
    applyBody,
    /routerRef\.current\.refresh\(\)/,
    '서버 트리도 함께 다시 그려야 한다',
  );

  // 두 경로(connect 복구, role-changed) 모두 같은 처리를 타야 한다
  const calls = source.match(/applyRoleChange\(\)/g) ?? [];
  assert.ok(
    calls.length >= 2,
    `권한 변경 경로가 ${calls.length}곳만 갱신한다. connect와 role-changed 둘 다 적용할 것`,
  );
});

test('connect는 role이 실제로 달라졌을 때만 화면을 새로 그린다', () => {
  // connect는 재연결마다 온다. 매번 refresh()를 부르면 진행 중인 문서·API
  // 요청이 취소된다(실제로 겪음). 세션과 다를 때만 갱신해야 한다.
  const connectHandler = source.slice(
    source.indexOf('SSE_EVENTS.CONNECT'),
    source.indexOf('SSE_EVENTS.NOTIFICATION'),
  );

  assert.match(
    connectHandler,
    /resolveRoleChange\(/,
    'connect에서 세션 role과 비교하지 않으면 재연결마다 refresh가 돈다',
  );
  assert.match(
    connectHandler,
    /if \(shouldUpdate\)/,
    '달라졌을 때만 갱신해야 한다',
  );
});

test('서버가 내려준 role을 ref에 반영한다', () => {
  // refresh() 후 서버가 새 role을 내려준다. 그때 ref를 갱신하지 않으면
  // 다음 connect가 또 "달라졌다"고 보고 refresh를 반복한다.
  assert.match(
    source,
    /if \(session\?\.role !== undefined\) \{\s*roleRef\.current = session\.role;/,
    '세션의 role을 ref에 반영해야 같은 변경이 반복되지 않는다',
  );
});

test('재연결에 상한과 백오프가 있다', () => {
  // EventSource의 자동 재연결은 끌 수 없고 횟수 제한도 없다. 연결이 계속
  // 실패하면 3초마다 영원히 재시도하는데, 매 시도가 백엔드에서 DB 커넥션을
  // 쓰기 때문에(subscribe → getUserRole) 풀이 고갈돼 알림과 무관한 요청까지
  // 30초 타임아웃이 난다. 실제로 겪은 장애다.
  assert.match(
    source,
    /retryCount > MAX_RETRY_COUNT/,
    '재시도 횟수에 상한이 없으면 실패가 계속될 때 백엔드 커넥션을 소진한다',
  );

  assert.match(
    source,
    /Math\.min\(/,
    '백오프에 상한이 없으면 지연이 무한정 커진다',
  );

  assert.match(
    source,
    /source\.close\(\);/,
    'error에서 close하지 않으면 EventSource가 자체 재연결을 계속한다',
  );
});

test('언마운트 후에는 재연결하지 않는다', () => {
  assert.match(
    source,
    /stopped = true;/,
    '정리 후에도 예약된 재연결이 남으면 떠난 페이지가 연결을 연다',
  );
  assert.match(
    source,
    /clearTimeout\(retryTimer\)/,
    '예약된 재연결 타이머를 지워야 한다',
  );
});

test('백엔드를 직접 구독하고 쿠키를 보낸다', () => {
  // EventSource는 Authorization 헤더를 못 붙인다. 쿠키 인증으로 바뀌면서
  // withCredentials로 쿠키를 보내 Next 중계 없이 직접 연결한다.
  // 빠뜨리면 크로스오리진이라 쿠키가 안 붙어 401이 되고, EventSource가
  // 무한 재연결한다.
  assert.match(
    source,
    /new EventSource\([^)]*\{\s*withCredentials:\s*true\s*\}/,
    'withCredentials 없이는 쿠키가 붙지 않아 인증에 실패한다',
  );

  assert.doesNotMatch(
    source,
    /SUBSCRIBE_URL = '\/api\//,
    '제거된 Next 중계 라우트를 가리키면 404가 된다',
  );
});

test('bfcache 복원 시 연결을 다시 연다', () => {
  // pagehide에서 닫은 뒤 뒤로가기로 복원되면 effect가 다시 돌지 않는다.
  // pageshow에서 되살리지 않으면 이후 알림과 권한 변경을 받지 못한다.
  assert.match(
    source,
    /addEventListener\('pageshow'/,
    'pageshow에서 재연결하지 않으면 bfcache 복원 후 알림이 끊긴다',
  );
  assert.match(
    source,
    /event\.persisted/,
    'bfcache 복원(persisted)일 때만 재연결해야 한다',
  );
  assert.match(
    source,
    /removeEventListener\('pageshow'/,
    'cleanup에서 리스너를 떼야 한다',
  );
});
