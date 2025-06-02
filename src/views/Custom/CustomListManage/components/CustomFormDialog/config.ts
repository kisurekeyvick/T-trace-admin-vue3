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
  contacts: string
  legalRepresentative: string
  phone: string
  landline: string
  zipCode: string
  address: string
  pointLocation: IPositionFormData[]
  type: string
  location: string
  facsimile: string
  email: string
  invoiceCompanyName: string
  invoiceTax: string
  invoiceCompanyAddress: string
  invoiceBank: string
  invoiceBankAccount: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    companyName: '',
    contacts: '',
    legalRepresentative: '',
    phone: '',
    landline: '',
    zipCode: '',
    address: '',
    pointLocation: [initPointFormData()],
    type: '',
    location: '',
    facsimile: '',
    email: '',
    invoiceCompanyName: '',
    invoiceTax: '',
    invoiceCompanyAddress: '',
    invoiceBank: '',
    invoiceBankAccount: '',
  }
}

/**
 * @function
 * @desc 校验手机号
 * @param rule 
 * @param value 
 * @param callback 
 */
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

/**
 * @function
 * @desc 校验邮箱
 * @param rule 
 * @param value 
 * @param callback 
 */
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

/**
 * @function
 * @desc 校验传真
 * @param rule 
 * @param value 
 * @param callback 
 */
export const validateFacsimile = (rule, value, callback) => {
  const reg = /^\+?\d{1,3}[-.\s]?\(?\d{1,3}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/;
  if (value === '') {
    callback();
  } else if (!reg.test(value)) {
    callback(new Error('请输入正确的传真号'));
  } else {
    callback();
  }
}
