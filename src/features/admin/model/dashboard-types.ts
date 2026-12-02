import type { ApplicationStatus } from '@/entities/admin/model/types';

export interface AdminClub {
  id: number;
  universityName: string;
  name: string;
  category: string;
  affiliation: string;
  description: string;
  logo: string;
  clubMaster: {
    id: number;
    name: string;
    email: string;
  } | null;
}

export type ApplicationKind = 'club' | 'master';

export interface ApplicationCardItem {
  key: string;
  kind: ApplicationKind;
  applicationId: number;
  clubName: string;
  universityName: string;
  applicantName: string;
  status: ApplicationStatus;
  rejectReason: string | null;
  createdAt: string;
  category?: string;
  affiliation?: string;
  logo?: string;
  instagram?: string;
  description?: string;
}
