export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const getRecordAbnormalOptions = () => {
  return [
    { label: '草稿', value: 1 },
    { label: '待审核', value: 2 },
    { label: '审核退回', value: 3 },
    { label: '审核通过', value: 4 },
  ]
}