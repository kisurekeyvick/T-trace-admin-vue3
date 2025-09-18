export interface IFormData {
  name: string
  weight: string
  remark: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    weight: '',
    remark: ''
  }
}
