import { generateUUID } from '@/utils'

export interface IFormData {
  userCode: string
  userName: string
  role: string
  code?: string
  avatar?: any
  certification: ICertificationItem[]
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
    certification: [buildCertificationItem()]
  }
}

export interface ICertificationItem {
  key: string
  name: string
  fileList: any[]
}

/**
 * @function
 * @desc 新增一个资质
 * @returns 
 */
export const buildCertificationItem = () => {
  return {
    key: generateUUID(),
    name: '',
    fileList: []
  }
}