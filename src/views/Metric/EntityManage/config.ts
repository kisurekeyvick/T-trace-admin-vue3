export const getSourceOptions = () => ([
  { label: 'COMET', value: 'COMET' },
  { label: 'CAMET', value: 'CAMET' },
  { label: 'SHARE', value: 'SHARE' },
]);

export interface IListItem {
  createTime: string
  updateTime: string
  creator: string
  updater: string
  deleted: boolean
  id: string
  source: string
  sortOrder: number
  companyName: string
  companyCode: string
  companyFullNameCn: string
  companyFullNameEn: string
  companyId: string
  city: string
  country: string
  [key: string]: any
}