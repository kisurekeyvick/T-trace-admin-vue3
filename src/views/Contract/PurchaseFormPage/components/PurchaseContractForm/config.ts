import { generateUUID } from '@/utils'
import { cloneDeep } from 'lodash-es'
import Decimal from 'decimal.js';

export interface IFormData {
  remark: string
  fileUrls: any
  signTime: any
  validTime: any
  signAddress: string
  totalPrice: number
  discountPercent: number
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
    totalPrice: 0,
    discountPercent: 100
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
    total: undefined,
    remark: undefined
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

export enum payloadActionEnum {
  /** 价格更新 */
  priceUpdate = 'priceUpdate',
}

export interface IChangePayload {
  action: payloadActionEnum
  payload: {
    [key: string]: any
  }
  [key: string]: any
}

/**
 * @function
 * @desc 计算价格
 * @param param0 
 * @returns 
 */
export const getCalcluatorPriceInfo = ({
  formList, discountPercent
}: {
  formList: Array<ReturnType<typeof buildTrData>>
  discountPercent: number
}): any => {
  const nextFormList = cloneDeep(formList).map((item: any) => {
    const { price, count } = item;
    let totalValue: number | undefined = undefined;
    if (price >= 0 && count >= 0) {
      totalValue = price * count;
    }
    return {
      ...item,
      total: totalValue
    }
  });

  const nextFinalPrice = nextFormList.reduce((pre, cur) => {
    pre += (cur.total || 0);
    return pre;
  }, 0);

  return {
    formList: nextFormList,
    totalPrice: new Decimal(nextFinalPrice * discountPercent * 0.01).toFixed(2),
  }
}

export const getDiscountPrice = ({
  discountPercent, totalPrice
}: { discountPercent: number, totalPrice: number }) => {
  return new Decimal(totalPrice * discountPercent * 0.01).toFixed(2);
}