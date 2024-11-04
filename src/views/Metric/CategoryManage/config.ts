export const getSourceOptions = () => ([
  { label: 'COMET', value: 'COMET' },
  { label: 'CAMET', value: 'CAMET' },
  { label: 'SHARE', value: 'SHARE' },
]);

export interface IListItem {
  createTime: string,
  updateTime: string,
  creator: string
  updater: string,
  deleted: boolean,
  id: string,
  name: string,
  parentId: null | string,
  sortOrder: number,
  source: "COMET" | 'CAMET' | 'SHARE'
  children?: IListItem[]
  [key: string]: any
}