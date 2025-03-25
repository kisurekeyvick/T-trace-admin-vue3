export interface IFormData {
  name: string
  classify: string,
  tags: undefined | any,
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
    classify: '',
    tags: undefined,
    remark: '',
  }
}
