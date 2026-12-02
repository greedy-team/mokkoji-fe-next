import type { ClubCategory, ClubAffiliation } from '@/shared/model/type';

export interface AdminClub {
  clubId: number;
  clubName: string;
  universityCode: string;
  universityName: string;
  category: ClubCategory;
  affiliation: ClubAffiliation;
  logo: string;
  masterId: number;
  masterName: string;
  masterEmail: string;
}

export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type AdminRole = 'UNIVERSITY_ADMIN' | 'MOKKOJI_ADMIN';

export interface AdminInfo {
  role: AdminRole;
  universityCode: string | null;
}

export interface ClubMasterApplication {
  id: number;
  universityName: string;
  clubName: string;
  userName: string;
  status: ApplicationStatus;
  rejectReason: string | null;
  createdAt: string;
}

export interface ClubApplication {
  applicationId: number;
  universityName: string;
  clubName: string;
  applicantName: string;
  category: string;
  affiliation: string;
  description: string;
  logo: string;
  instagram: string;
  status: ApplicationStatus;
  rejectReason: string | null;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
}
