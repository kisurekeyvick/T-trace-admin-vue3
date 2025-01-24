export interface IFormData {
  name: string
  middleCategory: string
  modelNumber: string
  projectNature: string
  forceOutboundCalibration: boolean
  calibrationInstrumentIds: string
  remark: string
  status: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    middleCategory: '',
    modelNumber: '',
    projectNature: '',
    forceOutboundCalibration: false,
    calibrationInstrumentIds: '',
    remark: '',
    status: ''
  }
}
