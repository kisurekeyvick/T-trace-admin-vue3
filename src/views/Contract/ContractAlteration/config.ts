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
 * @desc 版本审核状态
 */
export const versionStatusList = {
  '10': { label: '审核中', tagType: 'info', },
  '20': { label: '审核退回', tagType: 'danger', },
  '25': { label: '审核通过', tagType: 'success', },
}

export const getVersionStatusOptions = () => {
  return [
    { label: '审核中', value: 10 },
    { label: '审核退回', value: 20 },
    { label: '审核通过', value: 25 },
  ]
}
