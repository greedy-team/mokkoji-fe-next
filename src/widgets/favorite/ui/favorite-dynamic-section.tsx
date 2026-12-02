'use client';

import { useDeferredValue, useMemo, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import CustomCalendar from '@/features/favorite/ui/custom-calendar';
import RecruitFavoriteList from '@/entities/favorite/ui/recruit-favorite-list';
import RecruitDeadlineSoonList from '@/entities/favorite/ui/recruit-dead-line-list';
import { getFavoriteRecruitOptions } from '@/entities/favorite/api/queries';

function FavoriteDynamicSection() {
  const [value, setValue] = useState<Date>(new Date());
  const [activeStartDate, setActiveStartDate] = useState<Date>(new Date());

  const yearMonth = useMemo(() => {
    const year = activeStartDate.getFullYear();
    const month = String(activeStartDate.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }, [activeStartDate]);

  // 달을 넘길 때 새 달 데이터를 받는 동안 로딩 화면 대신 이전 달 표시를 유지한다
  const deferredYearMonth = useDeferredValue(yearMonth);
  const { data: favoriteRecruitments } = useSuspenseQuery(
    getFavoriteRecruitOptions(deferredYearMonth),
  );

  return (
    <div className="flex flex-col-reverse gap-2 lg:flex-row">
      <CustomCalendar
        value={value}
        setValue={setValue}
        activeStartDate={activeStartDate}
        setActiveStartDate={setActiveStartDate}
        data={favoriteRecruitments}
      />
      <div className="flex flex-col gap-4 lg:ml-4 lg:w-[400px]">
        <RecruitFavoriteList data={favoriteRecruitments} />
        <RecruitDeadlineSoonList data={favoriteRecruitments} />
      </div>
    </div>
  );
}

export default FavoriteDynamicSection;
