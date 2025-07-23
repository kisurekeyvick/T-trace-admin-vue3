import { generateUUID } from '@/utils'

export interface IFormData {
  name: string
  roleId: string
  code?: string
  avatar?: any
  // certification: ICertificationItem[]
  phone: string
  email: string
  status: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    code: '',
    name: '',
    roleId: '',
    username: '',
    account: '',
    // certification: [buildCertificationItem()],
    phone: '',
    email: '',
    status: ''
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

export const validatePhone = (rule, value, callback) => {
  const mobileReg = /^1[3-9]\d{9}$/;
  const landlineReg = /^(?:\d{3,4}-)?\d{7,8}(?:-\d+)?$/;

  if (!value) {
    callback(new Error('电话号码不能为空'));
  } else if (!mobileReg.test(value) && !landlineReg.test(value)) {
    callback(new Error('请输入正确的手机号或座机号'));
  } else {
    callback();
  }
};
