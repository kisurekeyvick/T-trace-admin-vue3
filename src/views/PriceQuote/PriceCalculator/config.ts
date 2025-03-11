import dayjs from 'dayjs';

export interface IBaseFormData {
  receiptNum: string
  dateTime: any
  name: string
  creator: string
  salesman: any
  customerInfo: any
  remark: string
  [key:string]: any
}


/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitBaseFormData = (userInfo: any): IBaseFormData => {
  const { nickname } = userInfo;

  return {
    receiptNum: '',
    dateTime: dayjs(),
    name: '',
    creator: nickname,
    salesman: null,
    customerInfo: {},
    remark: '',
  }
}

export const getInitOtherFormData = () => {
  return {}
}
