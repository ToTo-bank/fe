/**
 * 시작일까지의 D-Day를 계산합니다.
 * @param startDateString 'YYYY-MM-DD' 형식의 시작일
 * @returns D-Day 숫자 (오늘이 시작일이면 0, 시작일 전이면 양수, 지났으면 음수)
 */
export function calculateDDay(startDateString: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(startDateString);
  start.setHours(0, 0, 0, 0);

  const diffTime = start.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}

/**
 * D-Day 문자열을 포맷팅합니다.
 * @param dDay D-Day 숫자
 * @returns 'D-82', 'D-Day', '진행 중(D+5)' 등의 문자열
 */
export function formatDDay(dDay: number): string {
  if (dDay > 0) return `D-${dDay}`;
  if (dDay === 0) return 'D-Day';
  return `D+${Math.abs(dDay)}`;
}

/**
 * 두 날짜 사이의 일수를 계산합니다.
 * @param startDateString 'YYYY-MM-DD' 형식의 시작일
 * @param endDateString 'YYYY-MM-DD' 형식의 종료일
 * @returns 일수 차이
 */
export function calculateDateDiff(startDateString: string, endDateString: string): number {
  if (!startDateString || !endDateString) return 0;
  
  const start = new Date(startDateString);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(endDateString);
  end.setHours(0, 0, 0, 0);

  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}
