export interface IFormData {
  name: string
  price: number
  remark: string
  detectionFactor: any
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    price: 0,
    remark: '',
    detectionFactor: undefined
  }
}
