import * as Sentry from '@sentry/nextjs';
import { HTTPError } from 'ky';

function getHttpErrorMessage(status: number) {
  switch (status) {
    case 400:
      return '잘못된 요청입니다.';
    case 401:
      return '로그인이 필요합니다.';
    case 403:
      return '권한이 없습니다.';
    case 404:
      return '요청한 자원을 찾을 수 없습니다.';
    case 409:
      return '이미 등록된 동아리입니다.';
    case 500:
      return '서버 오류가 발생했습니다. 다시 시도해주세요.';
    default:
      return '알 수 없는 오류가 발생했습니다. 다시 시도해주세요.';
  }
}

async function readServerMessage(error: HTTPError): Promise<string | null> {
  try {
    const body = (await error.response.json()) as { message?: string };
    return body.message ?? null;
  } catch {
    return null;
  }
}

interface CustomErrorMapping {
  status: number;
  message: string;
}

const UNKNOWN_ERROR_MESSAGE = '알 수 없는 오류가 발생했습니다.';

/**
 * 사용자에게 보여줄 에러 메시지를 만든다. 백엔드가 준 메시지 → 호출부가 정한 메시지 → 상태 코드별 기본 메시지 순이다.
 * react-query 의 onError 처럼 예외를 직접 받는 클라이언트 코드는 이것만 쓴다.
 */
export async function getErrorMessage(
  error: unknown,
  customErrArray?: CustomErrorMapping[],
): Promise<string> {
  if (error instanceof HTTPError) {
    const { status } = error.response;

    // 4xx는 비로그인·없는 리소스처럼 정상 흐름인 경우가 대부분이라 제외한다
    if (status >= 500) {
      Sentry.captureException(error);
    }

    const serverMessage = await readServerMessage(error);
    if (serverMessage) return serverMessage;

    const customMessage = customErrArray?.find(
      (item) => item.status === status,
    );
    return customMessage?.message ?? getHttpErrorMessage(status);
  }
  // HTTPError가 아니면 네트워크 단절, JSON 파싱 실패 등 예상하지 못한 상황이다
  Sentry.captureException(error);
  return UNKNOWN_ERROR_MESSAGE;
}

/** Server Action 전용. 예외를 클라이언트로 던질 수 없어 실패를 값으로 돌려준다. */
async function createErrorResponse(
  error: Error,
  customErrArray?: CustomErrorMapping[],
) {
  const message = await getErrorMessage(error, customErrArray);
  const status = error instanceof HTTPError ? error.response.status : 500;
  return { ok: false, message, data: undefined, status };
}

export default createErrorResponse;
