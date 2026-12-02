'use client';

import {
  useMutation,
  useQueryClient,
  useSuspenseQueries,
} from '@tanstack/react-query';
import { toast } from 'react-toastify';
import ClubMasterApplicationWidget from '@/widgets/admin/ui/ClubMasterApplicationWidget';
import {
  approveApplicationMutationOptions,
  rejectApplicationMutationOptions,
} from '@/features/admin/api/mutations';
import type { ApplicationKind } from '@/features/admin/model/dashboard-types';
import {
  clubApplicationBaseKey,
  clubMasterApplicationBaseKey,
  getClubApplicationListOptions,
  getClubMasterApplicationListOptions,
} from '@/entities/admin/api/queries';
import { getErrorMessage } from '@/shared/lib/error-message';

interface AdminApplicationSectionProps {
  universityCode?: string;
}

function AdminApplicationSection({
  universityCode,
}: AdminApplicationSectionProps) {
  const queryClient = useQueryClient();
  const [clubMasterApplications, pending, approved, rejected] =
    useSuspenseQueries({
      queries: [
        getClubMasterApplicationListOptions(universityCode),
        getClubApplicationListOptions('PENDING', universityCode),
        getClubApplicationListOptions('APPROVED', universityCode),
        getClubApplicationListOptions('REJECTED', universityCode),
      ],
    });

  const invalidateApplications = (kind: ApplicationKind) =>
    queryClient.invalidateQueries({
      queryKey:
        kind === 'club' ? clubApplicationBaseKey : clubMasterApplicationBaseKey,
    });

  const showError = async (error: Error) => {
    toast.error(await getErrorMessage(error));
  };

  const { mutate: approve, isPending: isApproving } = useMutation({
    ...approveApplicationMutationOptions(),
    onSuccess: (_, { kind }) => invalidateApplications(kind),
    onError: showError,
  });

  const { mutate: reject, isPending: isRejecting } = useMutation({
    ...rejectApplicationMutationOptions(),
    onSuccess: (_, { kind }) => {
      invalidateApplications(kind);
      toast.success(
        kind === 'club'
          ? '동아리 생성 신청을 반려했습니다.'
          : '동아리장 신청을 반려했습니다.',
      );
    },
    onError: showError,
  });

  return (
    <ClubMasterApplicationWidget
      key={universityCode}
      clubMasterApplications={clubMasterApplications.data}
      clubApplications={[...pending.data, ...approved.data, ...rejected.data]}
      isMutating={isApproving || isRejecting}
      onApprove={(target, onSuccess) => approve(target, { onSuccess })}
      onReject={reject}
    />
  );
}

export default AdminApplicationSection;
