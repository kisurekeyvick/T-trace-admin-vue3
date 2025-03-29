export interface IFormData {
  maintainTime: any
  maintainContent: string
  remark: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    maintainTime: undefined,
    maintainContent: '',
    remark: ''
  }
}
