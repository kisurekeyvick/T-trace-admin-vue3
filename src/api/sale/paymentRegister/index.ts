import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【账目管理】【付款登记管理】新增 */
export const createPaymentRegister = (data: any) => {
  return request.post({ url: 'trace/contract/payment-register/create', data })
}

/** 【账目管理】【付款登记管理】更新 */
export const updatePaymentRegister = (data: any) => {
  return request.put({ url: 'trace/contract/payment-register/update', data })
}

/** 【账目管理】【付款登记管理】分页 */
export const getPaymentRegisterList = (params: any) => {
  return request.get({ url: 'trace/contract/payment-register/page', params })
}

/** 【账目管理】【付款登记管理】分页 */
export const getPaymentRegisterDetail = (id: any) => {
  return request.get({ url: 'trace/contract/payment-register/get?id=' + id})
}

/** 【账目管理】【付款登记管理】删除 */
export const deletePaymentRegister = (id: number) => {
  return request.delete({ url: 'trace/contract/payment-register/delete?id=' + id})
}

/** 【账目管理】【付款登记管理】财务部更新付款开票信息 */
export const updatePaymentRegisterByFinance = (data: any) => {
  return request.put({ url: 'trace/contract/payment-register/updateByFinance', data })
}