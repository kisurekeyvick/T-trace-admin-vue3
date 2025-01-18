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