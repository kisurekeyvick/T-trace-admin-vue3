export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const riskStatusList = {
  '1': { label: '高风险', tagType: 'danger', },
  '2': { label: '中风险', tagType: 'warning', },
  '3': { label: '低风险', tagType: 'success', },
}

export const getRiskList = () => ([
  { label: '高风险', value: 1 },
  { label: '中风险', value: 2 },
  { label: '低风险', value: 3 },
])