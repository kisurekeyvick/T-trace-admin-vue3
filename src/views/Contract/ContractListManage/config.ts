export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

/**
 * @desc 获取项目类别
 * @returns 
 */
export const projectTypeList = {
  '0': '政府委托',
  '1': '企业委托',
  '2': '自送样'
};
export const getProjectTypeOptions = () => {
  return [
    { label: '政府委托', value: 0 },
    { label: '企业委托', value: 1 },
    { label: '自送样', value: 2 },
  ]
}

/**
 * @function
 * @desc 获取合同状态
 * @returns 
 */
export const contractStatusList = {
  '0': { label: '草稿', tagType: 'info', },
  '10': { label: '审核中', tagType: 'info', },
  '20': { label: '审核退回', tagType: 'danger', },
  '25': { label: '审核通过', tagType: 'success', },
  '30': { label: '待执行', tagType: 'primary', },
  '40': { label: '执行中(待开票)', tagType: 'warning', },
  '50': { label: '执行中(待收款)', tagType: 'warning', },
  '60': { label: '已结束', tagType: 'success', },
}

export const getContractStatusOptions = () => {
  return [
    { label: '草稿', value: 0 },
    { label: '审核中', value: 10 },
    { label: '审核退回', value: 20 },
    { label: '审核通过', value: 25 },
    { label: '待执行', value: 30 },
    { label: '执行中(待开票)', value: 40 },
    { label: '执行中(待收款)', value: 50 },
    { label: '已结束', value: 60 },
  ]
}