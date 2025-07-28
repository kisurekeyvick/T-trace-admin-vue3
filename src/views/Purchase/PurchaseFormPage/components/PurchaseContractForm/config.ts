import { generateUUID } from '@/utils'
import { cloneDeep, pick } from 'lodash-es'
import Decimal from 'decimal.js';

export interface IFormData {
  name: string
  orderDate: any
  expireTime: any
  location: string
  totalProductPrice: number
  contractType: any
  // discountPercent: number
  purchaseInvoiceType: number
  purchaseTaxType: number
  fileUrl: any
  remark: string
  [key: string]: any
}

/**
 * @function
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): any => {
  return {
    name: '',
    orderDate: undefined,
    expireTime: undefined,
    location: '',
    totalProductPrice: undefined,
    contractType: undefined,
    // discountPercent: 100,
    purchaseInvoiceType: undefined,
    purchaseTaxType: undefined,
    fileUrl: undefined,
    remark: '',
  }
}

/**
 * @function
 * @desc format接口返回的数据
 * @param resData 
 */
export const formatResponeData = async (resData: any) => {
  const { ownerUserId, ownerUserName, supplierId, supplierName } = resData;
  return Promise.resolve({
    nextFormData: {
      ...pick(resData, [
        'name', 'orderDate', 'expireTime', 'location', 'totalProductPrice',
        // 'discountPercent', 
        'fileUrl', 'remark',
        'totalPrice', 'totalPriceText', 'no',
        'purchaseInvoiceType', 'purchaseTaxType'
      ])
    }, 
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
// export const getCalcluatorPriceInfo = ({
//   formList, discountPercent
// }: {
//   formList: Array<ReturnType<typeof buildTrData>>
//   discountPercent: number
// }): any => {
//   const nextFormList = cloneDeep(formList).map((item: any) => {
//     const { price, count } = item;
//     let totalValue: number | undefined = undefined;
//     if (price >= 0 && count >= 0) {
//       totalValue = price * count;
//     }
//     return {
//       ...item,
//       total: totalValue
//     }
//   });

//   const nextFinalPrice = nextFormList.reduce((pre, cur) => {
//     pre += (cur.total || 0);
//     return pre;
//   }, 0);

//   return {
//     formList: nextFormList,
//     totalPrice: new Decimal(nextFinalPrice * discountPercent * 0.01).toFixed(2),
//   }
// }
export const getCalcluatorPriceInfo = ({
  discountPercent, totalProductPrice
}: { discountPercent: number, totalProductPrice: number }) => {
  return new Decimal(totalProductPrice * discountPercent * 0.01).toFixed(2);
}