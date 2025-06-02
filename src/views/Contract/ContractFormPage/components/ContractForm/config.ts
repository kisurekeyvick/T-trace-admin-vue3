import dayjs from "dayjs"
import { cloneDeep, pick } from "lodash-es";
import * as QuotedPriceApis from '@/api/quotedPrice/record/index';
import * as CustomerApis from '@/api/custom/customList/index';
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
export const formatResponeData = async (resData: any) => {
  const { endTime, startTime, businessId } = resData;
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
    ]),
    id: resData['businessId'],
    name: resData['businessName']
  };

  /** 固定合同信息 */
  const { orderDate } = resData;
  const nextContractInfo = {
    no: resData['no'],
    orderDate: resData['orderDate'],
    orderDateTime: orderDate ? dayjs(orderDate).format('YYYY-MM-DD') : orderDate
  }

  /* 加载订单号信息 */
  const priceOrderInfo = await QuotedPriceApis.getQuotePriceDetail({
    id: businessId
  });
  Object.assign(nextBusinessInfo, {
    ...pick(priceOrderInfo, [
      'discountPercent', 'travelPrice'
    ])
  });

  return Promise.resolve({
    nextFormData,
    nextBusinessInfo,
    nextContractInfo
  });
}

/**
 * @function
 * @desc 获取客户信息
 * @param info 
 * @returns 
 */
export const getCustomerInfo = async (info: any) => {
  const { customerId } = info;

  const customerInfo = await CustomerApis.getCustomerDetail({ id: customerId });
  if (customerInfo) {
    return Promise.resolve(customerInfo);
  } else {
    return Promise.resolve(cloneDeep(info));
  }
}