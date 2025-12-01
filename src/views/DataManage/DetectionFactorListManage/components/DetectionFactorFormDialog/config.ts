export interface IFormData {
  name: string
  mediums: string
  sampleTypeId: string
  instrumentMiddleCategories: string[]
  duration: number | undefined
  remark: string
  compound: boolean
  qualification: boolean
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
    sampleTypeId: '',
    instrumentMiddleCategories: [],
    duration: undefined,
    remark: '',
    compound: false,
    qualification: false
  }
}
