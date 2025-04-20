export interface IFormData {
  price: number
  remark: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    price: 1,
    remark: ''
  }
}