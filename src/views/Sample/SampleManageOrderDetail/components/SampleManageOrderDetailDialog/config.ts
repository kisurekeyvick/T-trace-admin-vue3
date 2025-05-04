export type IOptions = Array<{ label: string; value: any }>

export interface IFormData {
  samplingDate: any
  remark: string
  [key:string]: any
}

export const getInitFormData = (): IFormData => {
  return {
    samplingDate: [],
    remark: ''
  }
}