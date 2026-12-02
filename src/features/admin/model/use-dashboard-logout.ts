'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { logoutDashboardMutationOptions } from '@/features/admin/api/mutations';

/** 로그아웃이 실패해도 화면은 로그아웃 상태로 돌려야 하므로 성공·실패 모두 로그인으로 보낸다. */
export default function useDashboardLogout() {
  const router = useRouter();
  const { mutate } = useMutation({
    ...logoutDashboardMutationOptions(),
    onSettled: () => router.replace('/dashboard/login'),
  });
  return mutate;
}
