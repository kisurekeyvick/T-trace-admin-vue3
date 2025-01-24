export interface IListItem {
  [key: string]: any
}

export const getStatusOptionsList = () => ([
  { label: '启用', value: 0 },
  { label: '禁用', value: 1 },
]);

export type IOptions = Array<{ label: string; value: any }>