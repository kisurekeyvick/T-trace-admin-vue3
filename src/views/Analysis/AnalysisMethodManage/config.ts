export interface IListItem {
  [key: string]: any
}

export const getTypeList = () => ([
  // { label: '全部', value: '' },
  { label: '废水', value: '1' },
  { label: '噪声', value: '2' },
  { label: '土壤', value: '3' },
])

export const boolList = {
  '0': '否',
  '1': '是'
}
export const getIsUseOptions = () => ([
  { label: '否', value: 0 },
  { label: '是', value: 1 },
])

export type IOptions = Array<{ label: string; value: any }>