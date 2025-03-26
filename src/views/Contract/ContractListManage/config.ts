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
  '1': { label: '待审核', tagType: 'info', },
  '2': { label: '审核退回', tagType: 'danger', },
  '3': { label: '未开始', tagType: '', },
  '4': { label: '待开票', tagType: 'warning', },
  '5': { label: '待收款', tagType: 'warning', },
  '6': { label: '已结束', tagType: 'success', },
}

export const getContractStatusOptions = () => {
  return [
    { label: '草稿', value: 0 },
    { label: '待审核', value: 1 },
    { label: '审核退回', value: 2 },
    { label: '未开始', value: 3 },
    { label: '待开票', value: 4 },
    { label: '待收款', value: 5 },
    { label: '已结束', value: 6 },
  ]
}