export interface IFormData {
  userCode: string
  userName: string
  role: string
  code?: string
  avatar?: any
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    userCode: '',
    userName: '',
    role: '',
    code: '',
  }
}
