import dayjs from "dayjs"
import { pick } from "lodash-es"

export interface IFormData {
  name: string
  projectCategory: string
  time: any,
  remark: string
  [key: string]: any
}

/**
 * @function
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = () => {
  return {
    name: '',
    projectCategory: '',
    time: undefined,
    remark: ''
  }
}

/**
 * @function
 * @desc format接口返回的数据
 * @param resData 
 */
export const formatResponeData = (resData: any) => {
  const { endTime, startTime } = resData;
  const nextFormData = {
    ...pick(resData, ['name', 'projectCategory', 'remark']),
  };

  if (endTime && startTime) {
    Object.assign(nextFormData, {
      time: [dayjs(startTime), dayjs(endTime)]
    })
  }

  const nextBusinessInfo = {
    ...pick(resData, [
      'customerId', 'customerName', 'location',
      'ownerUserId', 'ownerUserName', 'contact', 
      'phone', 'totalPrice',
    ])
  };

  return {
    nextFormData,
    nextBusinessInfo
  }
}
