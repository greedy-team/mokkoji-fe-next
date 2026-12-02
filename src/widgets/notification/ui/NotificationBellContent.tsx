'use client';

import { useRef, useState } from 'react';
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { toast } from 'react-toastify';
import useUniversityCode from '@/shared/hooks/use-university-code';
import useClickOutside from '@/shared/hooks/use-click-outside';
import { AsyncBoundaryWithQuery } from '@/shared/ui/AsyncBoundary';
import { getErrorMessage } from '@/shared/lib/error-message';
import {
  getUnreadCountOptions,
  notificationBaseKey,
} from '@/entities/notification/api/queries';
import {
  readAllNotificationsMutationOptions,
  readNotificationMutationOptions,
} from '@/features/notification/api/mutations';
import NotificationBellButton from '@/features/notification/ui/NotificationBellButton';
import NotificationPanel from '@/features/notification/ui/NotificationPanel';
import NotificationListSection from './NotificationListSection';

const PANEL_CLASS_NAME =
  'absolute top-11 right-0 z-50 w-[22.75rem] max-sm:fixed max-sm:top-[3.75rem] max-sm:right-0 max-sm:left-0 max-sm:w-auto max-sm:rounded-none max-sm:border-x-0';

function NotificationBellContent() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const universityCode = useUniversityCode();
  const queryClient = useQueryClient();

  useClickOutside(containerRef, () => setIsOpen(false));

  const { data: unreadCount } = useSuspenseQuery(getUnreadCountOptions());

  const mutationCallbacks = {
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: notificationBaseKey }),
    onError: async (error: Error) => {
      toast.error(await getErrorMessage(error));
    },
  };
  const { mutate: readNotification } = useMutation({
    ...readNotificationMutationOptions(),
    ...mutationCallbacks,
  });
  const { mutate: readAllNotifications } = useMutation({
    ...readAllNotificationsMutationOptions(),
    ...mutationCallbacks,
  });

  const panelProps = {
    unreadCount,
    universityCode,
    onRead: readNotification,
    onReadAll: () => readAllNotifications(),
    className: PANEL_CLASS_NAME,
  };

  return (
    <div className="relative" ref={containerRef}>
      <NotificationBellButton
        unreadCount={unreadCount}
        isOpen={isOpen}
        onToggle={() => setIsOpen((previous) => !previous)}
      />
      {isOpen && (
        <AsyncBoundaryWithQuery
          pendingFallback={
            <NotificationPanel notifications={[]} isPending {...panelProps} />
          }
          rejectedFallback={
            <div
              className={`border-gray2 rounded-xl border bg-white shadow-lg ${PANEL_CLASS_NAME}`}
            >
              <p className="text-text-tertiary py-11 text-center text-xs">
                알림을 불러오지 못했습니다.
              </p>
            </div>
          }
        >
          <NotificationListSection {...panelProps} />
        </AsyncBoundaryWithQuery>
      )}
    </div>
  );
}

export default NotificationBellContent;
