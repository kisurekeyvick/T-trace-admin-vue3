export interface IFormData {
  apparatusName: string
  apparatusType: string
  apparatusModel: string
  project?: string[]
  adjusting: boolean
  sampleType: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    apparatusName: '',
    apparatusType: '',
    apparatusModel: '',
    project: [],
    adjusting: false,
    sampleType: '',
  }
}
