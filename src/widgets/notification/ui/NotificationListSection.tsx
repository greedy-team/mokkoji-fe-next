'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import {
  NOTIFICATION_PAGE_SIZE,
  getNotificationListOptions,
} from '@/entities/notification/api/queries';
import NotificationPanel from '@/features/notification/ui/NotificationPanel';

interface NotificationListSectionProps {
  unreadCount: number;
  universityCode: string;
  onRead: (notificationId: number) => void;
  onReadAll: () => void;
  className: string;
}

function NotificationListSection(props: NotificationListSectionProps) {
  const { data } = useSuspenseQuery(
    getNotificationListOptions({ page: 1, size: NOTIFICATION_PAGE_SIZE }),
  );

  return (
    <NotificationPanel
      notifications={data.notifications}
      isPending={false}
      {...props}
    />
  );
}

export default NotificationListSection;
