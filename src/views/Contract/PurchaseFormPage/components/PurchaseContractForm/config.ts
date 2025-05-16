import { generateUUID } from '@/utils'

export interface IFormData {
  remark: string
  fileUrls: any
  signTime: any
  validTime: any
  signAddress: string
  [key: string]: any
}

/**
 * @function
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = () => {
  return {
    remark: '',
    fileUrls: undefined,
    signTime: undefined,
    validTime: undefined,
    signAddress: '',
  }
}

/**
 * @function
 * @desc format接口返回的数据
 * @param resData 
 */
export const formatResponeData = async (resData: any) => {
  return Promise.resolve({
    nextFormData: {}, 
    nextCustomerInfo: {}, 
    nextSalesmanInfo: {}
  });
}

export const buildTrData = () => {
  return {
    key: generateUUID(),
    name: undefined,
    brand: undefined,
    model: undefined,
    count: undefined,
    price: undefined,
    tital: undefined,
    remark: undefined
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

/**
 * @function
 * @desc 计算价格
 * @param param0 
 * @returns 
 */
export const getCalcluatorPriceInfo = ({
  formList, discountsTestingCost
}: {
  formList: any[]
  discountsTestingCost: number
}) => {
  
}