export interface IFormData {
  name: string
  mediums: string
  instrumentMiddleCategories: string[] | string
  duration: number | undefined
  remark: string
  formJson: any
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    mediums: '',
    instrumentMiddleCategories: '',
    duration: undefined,
    remark: '',
    formJson: null
  }
}
