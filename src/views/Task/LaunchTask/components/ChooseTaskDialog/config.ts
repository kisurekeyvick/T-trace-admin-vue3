export interface IListItem {
  [key: string]: any
}

export const getTaskStatusList = () => ([
  { label: '未开始', value: '1' },
  { label: '进行中', value: '2' },
  { label: '已终止', value: '3' },
  { label: '已完成', value: '4' },
])

export type IOptions = Array<{ label: string; value: any }>