export interface IListItem {
  [key: string]: any
}

export const getTaskStatusList = () => ([
  { label: '未开始', value: '1', tag: 'warning' },
  { label: '进行中', value: '2', tag: 'success' },
  { label: '已终止', value: '3', tag: 'warning' },
  { label: '已完成', value: '4', tag: '' },
])

export type IOptions = Array<{ 
  label: string; 
  value: any;
  [key: string]: any
}>