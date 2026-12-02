import type { MutationOptions } from '@tanstack/react-query';
import type { ApplicationKind } from '@/features/admin/model/dashboard-types';
import deleteClub from './deleteClub';
import postDashboardLogin, {
  type DashboardLoginParams,
} from './postDashboardLogin';
import postDashboardLogout from './postDashboardLogout';
import approveClubApplication from './approveClubApplication';
import approveClubMasterApplication from './approveClubMasterApplication';
import rejectClubApplication from './rejectClubApplication';
import rejectClubMasterApplication from './rejectClubMasterApplication';

export interface ApplicationTarget {
  kind: ApplicationKind;
  applicationId: number;
}

export interface RejectApplicationVariables extends ApplicationTarget {
  rejectReason?: string;
}

export const deleteClubMutationOptions = () =>
  ({
    mutationFn: (clubId: number) => deleteClub(clubId),
  }) satisfies MutationOptions<void, Error, number>;

export const approveApplicationMutationOptions = () =>
  ({
    mutationFn: ({ kind, applicationId }: ApplicationTarget) =>
      kind === 'club'
        ? approveClubApplication(applicationId)
        : approveClubMasterApplication(applicationId),
  }) satisfies MutationOptions<void, Error, ApplicationTarget>;

export const rejectApplicationMutationOptions = () =>
  ({
    mutationFn: ({
      kind,
      applicationId,
      rejectReason,
    }: RejectApplicationVariables) =>
      kind === 'club'
        ? rejectClubApplication(applicationId, rejectReason)
        : rejectClubMasterApplication(applicationId, rejectReason),
  }) satisfies MutationOptions<void, Error, RejectApplicationVariables>;

export const loginDashboardMutationOptions = () =>
  ({
    mutationFn: (params: DashboardLoginParams) => postDashboardLogin(params),
  }) satisfies MutationOptions<void, Error, DashboardLoginParams>;

export const logoutDashboardMutationOptions = () =>
  ({
    mutationFn: () => postDashboardLogout(),
  }) satisfies MutationOptions<void, Error, void>;
