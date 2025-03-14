import { generateUUID } from '@/utils';

export interface IPositionFormData {
  content: string
  label: string
  uuid: string
}

export const initPointFormData = (): IPositionFormData => {
  return {
    uuid: generateUUID(),
    label: '',
    content: '',
  }
}

export interface IFormData {
  companyName: string
  contact: string
  phone: string
  address: string
  pointLocation: IPositionFormData[]
  type: string
  location: string
  fax: string
  email: string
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
    pointLocation: [initPointFormData()],
    type: '',
    location: '',
    fax: '',
    email: ''
  }
}

export const validatePhone = (rule, value, callback) => {
  const reg = /^1[3-9]\d{9}$/;
  if (value === '') {
    callback(new Error('手机号不能为空'));
  } else if (!reg.test(value)) {
    callback(new Error('请输入正确的手机号'));
  } else {
    callback();
  }
}

export const validateEmail = (rule, value, callback) => {
  const reg = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z]{2,4})+$/;
  if (value === '') {
    callback();
  } else if (!reg.test(value)) {
    callback(new Error('请输入正确的手机号'));
  } else {
    callback();
  }
}

export const validateFax = (rule, value, callback) => {
  const reg = /^\+?\d{1,3}[-.\s]?\(?\d{1,3}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/;
  if (value === '') {
    callback();
  } else if (!reg.test(value)) {
    callback(new Error('请输入正确的传真号'));
  } else {
    callback();
  }
}