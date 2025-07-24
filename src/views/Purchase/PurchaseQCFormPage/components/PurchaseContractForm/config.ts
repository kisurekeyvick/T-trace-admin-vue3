import { generateUUID } from '@/utils'
import { cloneDeep, omit } from 'lodash-es'
import Decimal from 'decimal.js';

export interface IFormData {
  name: string
  orderDate: any
  expireTime: any
  location: string

  discountPercent: number

  paymentMethod: string
  arrivalTime: string
  deliveryPlace: string
  contact: string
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
    name: '购销合同',
    orderDate: undefined,
    expireTime: undefined,
    location: '',
    discountPercent: 100,

    paymentMethod: '',
    arrivalTime: '',
    deliveryPlace: '杭州市萧山区北干街道兴议村天蓝环保院科技楼2楼',
    contact: '',
    remark: '',
  }
}

/**
 * @function
 * @desc format接口返回的数据
 * @param resData 
 */
export const formatResponeData = async (resData: any) => {
  const { ownerUserId, ownerUserName, productInfo, supplierId, supplierName } = resData;
  const nextProductInfo = (productInfo || []).map(item => {
    return {
      ...item,
      key: generateUUID()
    }
  })
  return Promise.resolve({
    nextFormData: {
      ...omit(resData, [
        'ownerUserId', 'ownerUserName', 'productInfo', 'supplierId', 'supplierName'
      ])
    }, 
    productInfo: nextProductInfo.length === 0 ? [buildTrData()] : nextProductInfo,
    nextSupplierInfo: {
      id: supplierId,
      name: supplierName
    }, 
    nextSalesmanInfo: {
      nickname: ownerUserName,
      id: ownerUserId
    }
  });
}

export const buildTrData = () => {
  return {
    key: generateUUID(),
    name: undefined,
    brand: undefined,
    model: undefined,
    count: undefined,
    units: '',
    price: undefined,
    totalPrice: undefined,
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
      totalPrice: totalValue
    }
  });

  const nextFinalPrice = nextFormList.reduce((pre, cur) => {
    pre += (cur.totalPrice || 0);
    return pre;
  }, 0);

  return {
    formList: nextFormList,
    totalPrice: new Decimal(nextFinalPrice * discountPercent * 0.01).toFixed(2),
    totalProductPrice: nextFinalPrice
  }
}