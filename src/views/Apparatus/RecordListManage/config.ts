export interface IListItem {
  [key: string]: any
}

export const getRecordTypeOptions = () => ([
  { label: '使用记录', value: '1' },
  { label: '校准记录', value: '2' },
  { label: '进库记录', value: '3' },
  { label: '出库记录', value: '4' },
])