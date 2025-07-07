export interface IFormData {
  name: string
  sealUrl: string
  deptIds: any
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
    sealUrl: '',
    deptIds: undefined,
    remark: ''
  }
}
