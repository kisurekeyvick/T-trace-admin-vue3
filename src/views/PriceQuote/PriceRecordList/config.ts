export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const getRecordAbnormalOptions = () => {
  return [
    { label: '正常', value: true },
    { label: '异常', value: false },
  ]
}