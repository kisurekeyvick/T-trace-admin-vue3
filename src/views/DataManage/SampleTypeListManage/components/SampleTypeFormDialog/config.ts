export interface IFormData {
  name: string
  weight: string
  frequency: number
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
    frequency: 1,
    remark: ''
  }
}
