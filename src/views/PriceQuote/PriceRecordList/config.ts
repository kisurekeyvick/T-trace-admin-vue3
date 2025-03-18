export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const recordStatusList = {
  '0': { label: '草稿', tagType: 'info', },
  '1': { label: '待审核', tagType: 'info', },
  '2': { label: '审核退回', tagType: 'danger', },
  '3': { label: '审核通过', tagType: 'success', },
}

export const getRecordAbnormalOptions = () => {
  return [
    { label: '草稿', value: 0 },
    { label: '待审核', value: 1 },
    { label: '审核退回', value: 2 },
    { label: '审核通过', value: 3 },
  ]
}