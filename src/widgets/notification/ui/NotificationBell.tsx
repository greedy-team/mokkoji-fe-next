'use client';

import dynamic from 'next/dynamic';
import { useSession } from '@/shared/lib/session-context';
import { AsyncBoundaryWithQuery } from '@/shared/ui/AsyncBoundary';

// 알림은 브라우저가 쿠키로 백엔드를 직접 부르므로 서버 렌더링에서는 그리지 않는다.
// 서버에서 그리면 useSuspenseQuery 가 서버에서 client-api 를 불러 실패한다
const NotificationBellContent = dynamic(
  () => import('./NotificationBellContent'),
  { ssr: false },
);

/**
 * 헤더의 알림 종. 전역 헤더에 있어 특정 페이지의 view가 prefetch할 수 없으므로
 * 이 컨테이너가 직접 조회한다. 패널을 열 때만 목록을 가져온다.
 * 안 읽은 개수를 못 가져오면 헤더 전체를 깨뜨리지 않고 종만 숨긴다.
 */
function NotificationBell() {
  const { status } = useSession();

  if (status !== 'authenticated') return null;

  return (
    <AsyncBoundaryWithQuery pendingFallback={null} rejectedFallback={null}>
      <NotificationBellContent />
    </AsyncBoundaryWithQuery>
  );
}

export default NotificationBell;
