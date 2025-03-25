export interface IFormData {
  name: string
  specification: string,
  no: any,
  remark: string
  findTime: any
  content: string
  finishTime: any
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
    remark: '',
    findTime: undefined,
    content: '',
    finishTime: undefined
  }
}
