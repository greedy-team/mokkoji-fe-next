'use client';

import { useSuspenseQueries } from '@tanstack/react-query';
import ClubMasterApplicationWidget from '@/widgets/admin/ui/ClubMasterApplicationWidget';
import {
  getClubApplicationListOptions,
  getClubMasterApplicationListOptions,
} from '@/entities/admin/api/queries';

interface AdminApplicationSectionProps {
  universityCode?: string;
}

function AdminApplicationSection({
  universityCode,
}: AdminApplicationSectionProps) {
  const [clubMasterApplications, pending, approved, rejected] =
    useSuspenseQueries({
      queries: [
        getClubMasterApplicationListOptions(universityCode),
        getClubApplicationListOptions('PENDING', universityCode),
        getClubApplicationListOptions('APPROVED', universityCode),
        getClubApplicationListOptions('REJECTED', universityCode),
      ],
    });

  return (
    <ClubMasterApplicationWidget
      key={universityCode}
      initialClubMasterApplications={clubMasterApplications.data}
      initialClubApplications={[
        ...pending.data,
        ...approved.data,
        ...rejected.data,
      ]}
    />
  );
}

export default AdminApplicationSection;
