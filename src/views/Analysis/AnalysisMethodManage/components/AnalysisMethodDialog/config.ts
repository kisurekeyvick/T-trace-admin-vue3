export interface IFormData {
  name: string
  enable: any
  cma: any
  laboratoryAccreditation: any
  defaultFlag: any
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    enable: undefined,
    cma: undefined,
    laboratoryAccreditation: undefined,
    defaultFlag: undefined,
  }
}
