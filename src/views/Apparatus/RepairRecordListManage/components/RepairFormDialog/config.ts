export interface IFormData {
  problemDescription: string
  problemDiscoveryTime: any
  maintenanceContent: string
  maintenanceEndTime: any
  remark: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    problemDescription: '',
    problemDiscoveryTime: undefined,
    maintenanceContent: '',
    maintenanceEndTime: undefined,
    remark: ''
  }
}
