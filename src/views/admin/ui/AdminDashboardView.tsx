import type { AdminRole } from '@/entities/admin/model/types';
import AdminUniversitySelectWidget from '@/widgets/admin/ui/AdminUniversitySelectWidget';
import type { UniversityOption } from '@/entities/university/model/type';

interface AdminDashboardViewProps {
  role: AdminRole;
  universities: UniversityOption[];
  selectedCode: string;
  applicationContent: React.ReactNode;
}

function AdminDashboardView({
  role,
  universities,
  selectedCode,
  applicationContent,
}: AdminDashboardViewProps) {
  const isMokkojiAdmin = role === 'MOKKOJI_ADMIN';
  const selectedUniversityName =
    universities.find((university) => university.code === selectedCode)?.name ??
    selectedCode;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-[20px] leading-[140%] font-semibold tracking-[-0.03em] text-[#000000]">
            승인 대기 신청
          </h2>
          <p className="text-[14px] leading-[140%] font-medium tracking-[-0.03em] text-[#8B95A1]">
            현재 승인 대기 중인 신청을 확인하고 처리할 수 있어요.
          </p>
        </div>
        {isMokkojiAdmin ? (
          <AdminUniversitySelectWidget
            universities={universities}
            selectedCode={selectedCode}
          />
        ) : (
          <span className="text-[16px] leading-[140%] font-medium text-[#474747]">
            {selectedUniversityName}
          </span>
        )}
      </div>

      {applicationContent}
    </div>
  );
}

export default AdminDashboardView;
