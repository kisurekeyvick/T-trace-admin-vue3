import dayjs from "dayjs"

export const buildSampleCode = ({
  order
}: {
  order: number
}) => {
  const time = dayjs()
  const year = time.format('YYYY');
  const month = time.format('MM');
  const day = time.format('DD');
  const hour = time.format('HH');
  const minute = time.format('mm');
  const second = time.format('ss');
  const prefix = 'TL';
  return `${prefix}${year}${month}${day}${hour}${minute}${second}${order}`;
}