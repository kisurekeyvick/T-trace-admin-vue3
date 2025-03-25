export interface IFormData {
  name: string
  specification: string,
  no: any,
  maintainTime: any
  content: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    specification: '',
    no: '',
    maintainTime: undefined,
    content: '',
  }
}
