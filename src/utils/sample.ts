import dayjs from "dayjs"

export const buildSampleCode = ({
  order
}: {
  order: number
}) => {
  const time = dayjs()
  const yearMonthDay = time.format('YYYY-MM-DD');
  const hour = time.format('HH');
  const minute = time.format('mm');
  const second = time.format('ss');
  const prefix = 'TL-';
  return `${prefix}${yearMonthDay}-${hour}-${minute}-${second}-${order}`;
}