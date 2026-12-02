import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';
import type { setupServer } from 'msw/node';

const API_URL = 'https://api.mock.test/api';
process.env.NEXT_PUBLIC_API_URL = API_URL;
// dashboard-client-api 는 서버에서 호출되면 에러를 던지므로 브라우저 환경으로 둔다
Object.assign(globalThis, { window: globalThis });

let server: ReturnType<typeof setupServer>;
let msw: typeof import('msw');
let dashboardClientApi: typeof import('@/shared/api/dashboard-client-api').default;
let getClientAdminInfo: typeof import('@/entities/admin/api/getClientAdminInfo').default;
let mutations: typeof import('@/features/admin/api/mutations');
let refreshCount = 0;

const adminInfo = { role: 'MOKKOJI_ADMIN', universityCode: null };

before(async () => {
  msw = await import('msw');
  const { setupServer: createServer } = await import('msw/node');
  dashboardClientApi = (await import('@/shared/api/dashboard-client-api'))
    .default;
  getClientAdminInfo = (await import('@/entities/admin/api/getClientAdminInfo'))
    .default;
  mutations = await import('@/features/admin/api/mutations');

  server = createServer();
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  refreshCount = 0;
});

after(() => server.close());

function useRefresh(isSuccess: boolean) {
  server.use(
    msw.http.post(`${API_URL}/admin/auth/refresh`, () => {
      refreshCount += 1;
      return isSuccess
        ? msw.HttpResponse.json({ data: null })
        : new msw.HttpResponse(null, { status: 401 });
    }),
  );
}

function useAdminMe(status: number) {
  server.use(
    msw.http.get(`${API_URL}/admin/me`, () =>
      status === 200
        ? msw.HttpResponse.json({ data: adminInfo })
        : new msw.HttpResponse(null, { status }),
    ),
  );
}

describe('getClientAdminInfo', () => {
  test('관리자 정보를 돌려준다', async () => {
    useAdminMe(200);

    assert.deepEqual(await getClientAdminInfo(), adminInfo);
  });

  test('401 이고 갱신도 실패하면 로그아웃 대상으로 null 을 돌려준다', async () => {
    useAdminMe(401);
    useRefresh(false);

    assert.equal(await getClientAdminInfo(), null);
    assert.equal(refreshCount, 1);
  });

  test('관리자가 없으면(404) null 을 돌려준다', async () => {
    useAdminMe(404);

    assert.equal(await getClientAdminInfo(), null);
  });

  test('서버 오류(5xx)는 에러 바운더리로 던진다', async () => {
    useAdminMe(500);

    await assert.rejects(getClientAdminInfo());
  });
});

describe('dashboardClientApi', () => {
  test('401 이면 관리자 refresh 로 한 번 갱신하고 같은 요청을 다시 보낸다', async () => {
    let callCount = 0;
    server.use(
      msw.http.get(`${API_URL}/admin/me`, () => {
        callCount += 1;
        return callCount === 1
          ? new msw.HttpResponse(null, { status: 401 })
          : msw.HttpResponse.json({ data: adminInfo });
      }),
    );
    useRefresh(true);

    const body = await dashboardClientApi.get('admin/me').json();

    assert.deepEqual(body, { data: adminInfo });
    assert.equal(refreshCount, 1);
    assert.equal(callCount, 2);
  });

  test('로그인 실패(401)는 갱신을 시도하지 않는다', async () => {
    server.use(
      msw.http.post(
        `${API_URL}/admin/auth/login`,
        () => new msw.HttpResponse(null, { status: 401 }),
      ),
    );
    useRefresh(true);

    await assert.rejects(
      dashboardClientApi.post('admin/auth/login', {
        json: { loginId: 'admin', password: 'wrong' },
      }),
    );
    assert.equal(refreshCount, 0);
  });
});

describe('승인·거절 mutation', () => {
  test('신청 종류에 맞는 승인 경로를 부른다', async () => {
    const calledPaths: string[] = [];
    server.use(
      msw.http.patch(`${API_URL}/admin/*`, ({ request }) => {
        calledPaths.push(new URL(request.url).pathname);
        return msw.HttpResponse.json({ data: null });
      }),
    );
    const { mutationFn } = mutations.approveApplicationMutationOptions();

    await mutationFn({ kind: 'club', applicationId: 1 });
    await mutationFn({ kind: 'master', applicationId: 2 });

    assert.deepEqual(calledPaths, [
      '/api/admin/club-applications/1/approve',
      '/api/admin/club-master-applications/2/approve',
    ]);
  });

  test('실패하면 값을 돌려주지 않고 예외를 던진다', async () => {
    server.use(
      msw.http.patch(
        `${API_URL}/admin/club-applications/1/reject`,
        () => new msw.HttpResponse(null, { status: 409 }),
      ),
    );
    const { mutationFn } = mutations.rejectApplicationMutationOptions();

    await assert.rejects(
      mutationFn({ kind: 'club', applicationId: 1, rejectReason: '사유' }),
    );
  });
});
