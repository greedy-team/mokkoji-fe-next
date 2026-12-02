import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HTTPError } from 'ky';
import type { NormalizedOptions } from 'ky';
import { getErrorMessage } from '@/shared/lib/error-message';

function httpError(status: number, body?: object) {
  const response = new Response(body ? JSON.stringify(body) : null, {
    status,
  });
  return new HTTPError(
    response,
    new Request('https://api.mock.test/api/favorites/1'),
    {} as NormalizedOptions,
  );
}

test('백엔드가 준 메시지를 가장 먼저 쓴다', async () => {
  const error = httpError(409, { message: '이미 처리된 신청입니다.' });

  assert.equal(
    await getErrorMessage(error, [{ status: 409, message: '호출부 문구' }]),
    '이미 처리된 신청입니다.',
  );
});

test('백엔드 메시지가 없으면 호출부가 정한 상태별 문구를 쓴다', async () => {
  const error = httpError(404);

  assert.equal(
    await getErrorMessage(error, [
      { status: 404, message: '즐겨찾기한 동아리가 없습니다.' },
    ]),
    '즐겨찾기한 동아리가 없습니다.',
  );
});

test('둘 다 없으면 상태 코드별 기본 문구를 쓴다', async () => {
  assert.equal(await getErrorMessage(httpError(403)), '권한이 없습니다.');
});

test('HTTP 오류가 아니면 알 수 없는 오류로 안내한다', async () => {
  assert.equal(
    await getErrorMessage(new TypeError('Failed to fetch')),
    '알 수 없는 오류가 발생했습니다.',
  );
});
