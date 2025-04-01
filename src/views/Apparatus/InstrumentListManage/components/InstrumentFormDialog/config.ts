export interface IFormData {
  nmodelNumber: string
  factoryNumber: string
  manufacturer: string
  accuracy: string
  purchaseTime: any
  acquisitionCosts: number | undefined
  startUseTime: any
  verificationCycle: number | undefined
  roomNumber: string
  verificationAttribute: string
  selfCalibration: string
  online: boolean
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    nmodelNumber: '',
    factoryNumber: '',
    manufacturer: '',
    accuracy: '',
    purchaseTime: undefined,
    acquisitionCosts: undefined,
    startUseTime: undefined,
    verificationCycle: undefined,
    roomNumber: '',
    verificationAttribute: '',
    selfCalibration: '',
    online: true
  }
}
