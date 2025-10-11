export interface IFormData {
  amount: number
  // date: any
  type: any
  reason: string
  remark: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    amount: 1,
    // date: undefined,
    type: undefined,
    reason: '',
    remark: ''
  }
}