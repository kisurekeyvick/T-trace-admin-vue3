export interface IFormData {
    name: string
    remark: string
    description: string
    sampleTypeId: string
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
      description: '',
      sampleTypeId: '',
    }
}
  