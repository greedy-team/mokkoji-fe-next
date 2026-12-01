'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import dashboardClientApi from '@/shared/api/dashboard-client-api';

export default function useDashboardLogout() {
  const router = useRouter();

  return useCallback(async () => {
    // 이미 만료돼 실패해도 화면은 로그아웃 상태로 돌린다
    await dashboardClientApi.post('admin/auth/logout').catch(() => undefined);
    router.replace('/dashboard/login');
  }, [router]);
}
