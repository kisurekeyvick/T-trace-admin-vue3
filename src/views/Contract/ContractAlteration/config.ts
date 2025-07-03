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

}

export const getVersionStatusOptions = () => {
  return [

  ]
}
