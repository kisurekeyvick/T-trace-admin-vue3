import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【账目管理】【付款管理】新增 */
export const createPayment = (data: any) => {
  return request.post({ url: 'trace/contract/payment_todo/create', data })
}

/** 【账目管理】【付款管理】更新 */
export const updatePayment = (data: any) => {
  return request.put({ url: 'trace/contract/payment_todo/update', data })
}

/** 【账目管理】【付款管理】分页 */
export const getPaymentList = (params: any) => {
  return request.get({ url: 'trace/contract/payment_todo/page', params })
}

/** 【账目管理】【付款管理】分页 */
export const getPaymentDetail = (id: any) => {
  return request.get({ url: 'trace/contract/payment_todo/get?id=' + id})
}

/** 【账目管理】【付款管理】删除 */
export const deletePayment = (id: number) => {
  return request.delete({ url: 'trace/contract/payment_todo/delete?id=' + id})
}

/** 【账目管理】【付款管理】财务部更新付款开票信息 */
export const updatePaymentByFinance = (data: any) => {
  return request.put({ url: 'trace/contract/payment_todo/updateByFinance', data })
}