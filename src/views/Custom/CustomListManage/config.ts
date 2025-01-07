export interface IListItem {
  [key: string]: any
}

export const getTypeList = () => ([
  // { label: '全部', value: '' },
  { label: '废水', value: '1' },
  { label: '噪声', value: '2' },
  { label: '土壤', value: '3' },
])

export const getSamplePointList = () => ([
  { label: '组织1', value: '1' },
  { label: '组织2', value: '2' },
  { label: '组织3', value: '3' },
])

export type IOptions = Array<{ label: string; value: any }>