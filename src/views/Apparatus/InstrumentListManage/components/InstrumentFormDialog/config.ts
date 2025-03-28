export interface IFormData {
  name: string
  remark: string
  status: string
  projectNature: string
  forceOutboundCalibration: boolean
  forceInboundCalibration: boolean
  calibrationInstrumentIds: string
  middleCategory: string
  modelNumber: string
  validTime: number | undefined
  validTimeUnit: string | undefined
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    remark: '',
    status: '',
    projectNature: '',
    forceOutboundCalibration: false,
    forceInboundCalibration: false,
    calibrationInstrumentIds: '',
    middleCategory: '',
    modelNumber: '',
    validTime: undefined,
    validTimeUnit: undefined
  }
}
