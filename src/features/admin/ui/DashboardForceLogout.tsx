'use client';

import { useEffect } from 'react';
import useDashboardLogout from '@/features/admin/model/use-dashboard-logout';

/**
 * 관리자 쿠키는 있지만 관리자 정보를 못 받았을 때 렌더한다.
 * 서버 컴포넌트는 쿠키를 지울 수 없고, 쿠키가 남은 채 로그인으로 보내면 미들웨어가 다시 대시보드로 돌려보내므로
 * 브라우저에서 백엔드 로그아웃으로 쿠키를 지운 뒤 이동한다.
 */
function DashboardForceLogout() {
  const logout = useDashboardLogout();

  useEffect(() => {
    logout();
  }, [logout]);

  return null;
}

export default DashboardForceLogout;
