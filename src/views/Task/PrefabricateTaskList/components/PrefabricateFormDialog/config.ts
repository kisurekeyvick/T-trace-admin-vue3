export type IOptions = Array<{ label: string; value: any }>

export interface IFormData {
  name: string
  detectionFactorIds: string
  receiveInstrument: boolean
  instrumentMiddleCategories: string
  sampleTypes: string[]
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
    detectionFactorIds: '',
    receiveInstrument: true,
    instrumentMiddleCategories: '',
    sampleTypes: [],
    remark: ''
  }
}
