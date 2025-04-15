export interface IListItem {
  [key: string]: any
}

export const recordStatusMapList = {
  '0': { label: '草稿', tagType: 'info', },
  '1': { label: '待审核', tagType: 'info', },
  '2': { label: '审核退回', tagType: 'danger', },
  '3': { label: '审核通过', tagType: 'success', },
}

export const getRecordStatusList = () => ([
  { label: '待审核', value: 1 },
  { label: '审核中', value: 2 },
  { label: '审核通过', value: 3 },
  { label: '审核退回', value: 4 },
])

export const getTestMainBody = () => ([
  { label: '污染源', value: '1' },
  { label: '大环境', value: '2' },
  { label: '污染源+大环境', value: '3' },
])

export type IOptions = Array<{ label: string; value: any }>