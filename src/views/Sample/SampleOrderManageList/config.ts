export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const getAuditStatusOptions = () => {
  return [
    { label: '未审核', value: '0', tagType: 'info', },
    { label: '已审核', value: '1', tagType: 'success', },
  ]
}

export const getAuditStatusList = {
  '0': { label: '未审核', tagType: 'info', },
  '1': { label: '已审核', tagType: 'success', },
}

export const getSamplingStatusOptions = () => {
  return [
    { label: '未交样', value: '0', tagType: 'info', },
    { label: '已交样', value: '1', tagType: 'success', },
  ]
}

export const getSamplingStatusList = {
  '0': { label: '未交样', tagType: 'info', },
  '1': { label: '已交样', tagType: 'success', },
}
