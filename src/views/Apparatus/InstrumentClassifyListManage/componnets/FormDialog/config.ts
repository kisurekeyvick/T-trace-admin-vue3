export interface IFormData {
  name: string
  classification: string,
  labels: undefined | any,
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
    classification: '',
    labels: undefined,
    remark: '',
  }
}
