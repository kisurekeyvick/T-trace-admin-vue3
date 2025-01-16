export interface IFormData {
  companyName: string
  contact: string
  phone: string
  address: string
  samplePoint: string
  type: string
  location: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    companyName: '',
    contact: '',
    phone: '',
    address: '',
    samplePoint: '',
    type: '',
    location: '',
  }
}
