export interface IFormData {
  name: string
  mediums: string
  rmb: number
  instrumentMiddleCategories: string[]
  duration: number | undefined
  remark: string
  formJson: any
  isCompound: boolean,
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
    rmb: 0,
    instrumentMiddleCategories: [],
    duration: undefined,
    remark: '',
    formJson: null,
    isCompound: false
  }
}
