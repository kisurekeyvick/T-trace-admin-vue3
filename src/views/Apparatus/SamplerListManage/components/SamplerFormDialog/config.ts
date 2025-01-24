export interface IFormData {
  name: string
  remark: string
  status: string
  projectNature: string
  middleCategory: string
  modelNumber: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    remark: '',
    status: '',
    projectNature: '',
    middleCategory: '',
    modelNumber: ''
  }
}
