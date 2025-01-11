export interface IListItem {
  [key: string]: any
}

export const getStatusOptions = () => ([
  { label: '状态1', value: '1' },
  { label: '状态2', value: '2' },
  { label: '状态3', value: '3' },
  { label: '状态4', value: '4' },
])