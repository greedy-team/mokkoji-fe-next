import type { MutationOptions } from '@tanstack/react-query';
import patchNotificationRead from './patchNotificationRead';
import patchAllNotificationsRead from './patchAllNotificationsRead';

export const readNotificationMutationOptions = () =>
  ({
    mutationFn: (notificationId: number) =>
      patchNotificationRead(notificationId),
  }) satisfies MutationOptions<void, Error, number>;

export const readAllNotificationsMutationOptions = () =>
  ({
    mutationFn: () => patchAllNotificationsRead(),
  }) satisfies MutationOptions<void, Error, void>;
